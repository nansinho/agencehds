import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import DOMPurify from "dompurify";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Eye, Loader2, MapPin, Globe, Sparkles, Layers, RefreshCw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface CityPage {
  id: string;
  nom: string;
  slug: string;
  departement: string;
  region: string;
  code_postal?: string;
  statut: "draft" | "published";
  created_at: string;
}

const REGIONS_FRANCE = [
  "Auvergne-Rhône-Alpes",
  "Bourgogne-Franche-Comté",
  "Bretagne",
  "Centre-Val de Loire",
  "Corse",
  "Grand Est",
  "Hauts-de-France",
  "Île-de-France",
  "Normandie",
  "Nouvelle-Aquitaine",
  "Occitanie",
  "Pays de la Loire",
  "Provence-Alpes-Côte d'Azur"
];

const POPULAR_CITIES_BY_REGION: Record<string, string[]> = {
  "Île-de-France": ["Paris", "Versailles", "Boulogne-Billancourt", "Saint-Denis", "Argenteuil", "Montreuil"],
  "Auvergne-Rhône-Alpes": ["Lyon", "Grenoble", "Saint-Étienne", "Annecy", "Chambéry", "Valence"],
  "Provence-Alpes-Côte d'Azur": ["Marseille", "Nice", "Toulon", "Aix-en-Provence", "Avignon", "Cannes"],
  "Occitanie": ["Toulouse", "Montpellier", "Nîmes", "Perpignan", "Béziers", "Carcassonne"],
  "Nouvelle-Aquitaine": ["Bordeaux", "Limoges", "Poitiers", "La Rochelle", "Pau", "Bayonne"],
  "Grand Est": ["Strasbourg", "Reims", "Metz", "Mulhouse", "Nancy", "Colmar"],
  "Hauts-de-France": ["Lille", "Amiens", "Roubaix", "Tourcoing", "Dunkerque", "Calais"],
  "Bretagne": ["Rennes", "Brest", "Quimper", "Lorient", "Vannes", "Saint-Malo"],
  "Pays de la Loire": ["Nantes", "Angers", "Le Mans", "Saint-Nazaire", "Cholet", "Laval"],
  "Normandie": ["Rouen", "Le Havre", "Caen", "Cherbourg", "Évreux", "Dieppe"],
  "Bourgogne-Franche-Comté": ["Dijon", "Besançon", "Belfort", "Chalon-sur-Saône", "Auxerre", "Nevers"],
  "Centre-Val de Loire": ["Tours", "Orléans", "Bourges", "Blois", "Chartres", "Châteauroux"],
  "Corse": ["Ajaccio", "Bastia", "Porto-Vecchio", "Bonifacio", "Calvi", "Corte"]
};

import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

export const AdminCities = () => {
  const { toast } = useToast();
  const [cities, setCities] = useState<CityPage[]>([]);
  const [filteredCities, setFilteredCities] = useState<CityPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openBatchDialog, setOpenBatchDialog] = useState(false);
  const [previewCity, setPreviewCity] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRegion, setFilterRegion] = useState<string>("all");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [cityToDelete, setCityToDelete] = useState<CityPage | null>(null);
  
  const [formData, setFormData] = useState({
    nom: "",
  });
  const [cityInfo, setCityInfo] = useState<any[]>([]);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [searchingCity, setSearchingCity] = useState(false);
  
  // Batch generation
  const [batchRegion, setBatchRegion] = useState<string>("");
  const [selectedBatchCities, setSelectedBatchCities] = useState<string[]>([]);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0 });

  useEffect(() => {
    fetchCities();
  }, []);

  useEffect(() => {
    filterCities();
  }, [cities, searchTerm, filterRegion, filterStatut]);

  const fetchCities = async () => {
    try {
      const { data, error } = await supabase
        .from("city_pages")
        .select("*")
        .order("region", { ascending: true })
        .order("nom", { ascending: true });

      if (error) throw error;
      setCities((data || []) as CityPage[]);
    } catch (error) {
      console.error("Error fetching cities:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les villes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterCities = () => {
    let filtered = [...cities];

    if (searchTerm) {
      filtered = filtered.filter(city =>
        city.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        city.departement.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterRegion && filterRegion !== "all") {
      filtered = filtered.filter(city => city.region === filterRegion);
    }

    if (filterStatut && filterStatut !== "all") {
      filtered = filtered.filter(city => city.statut === filterStatut);
    }

    setFilteredCities(filtered);
  };

  const searchCityInfo = async (cityName: string) => {
    if (!cityName || cityName.length < 3) {
      setCityInfo([]);
      return;
    }

    setSearchingCity(true);
    try {
      const response = await fetch(
        `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(cityName)}&fields=nom,code,codesPostaux,codeDepartement,codeRegion,departement,region&limit=5`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        // Map all results to display as options
        const cities = data.map((city: any) => ({
          nom: city.nom,
          departement: `${city.codeDepartement} - ${city.departement.nom}`,
          region: city.region.nom,
          code_postal: city.codesPostaux[0] || "",
        }));
        setCityInfo(cities);
      } else {
        setCityInfo([]);
        toast({
          title: "Ville non trouvée",
          description: "Impossible de trouver cette ville dans la base française",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error searching city:", error);
      setCityInfo([]);
    } finally {
      setSearchingCity(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedCity) {
      toast({
        title: "Erreur",
        description: "Veuillez d'abord sélectionner une ville",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-city-page", {
        body: selectedCity,
      });

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Page ville générée avec succès !",
      });

      setOpenDialog(false);
      setFormData({ nom: "" });
      setCityInfo([]);
      setSelectedCity(null);
      fetchCities();
    } catch (error) {
      console.error("Error generating city:", error);
      toast({
        title: "Erreur",
        description: "Impossible de générer la page ville",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleBatchGenerate = async () => {
    if (selectedBatchCities.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner au moins une ville",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);
    setBatchProgress({ current: 0, total: selectedBatchCities.length });

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < selectedBatchCities.length; i++) {
      const cityName = selectedBatchCities[i];
      setBatchProgress({ current: i + 1, total: selectedBatchCities.length });

      try {
        // Fetch city info from API
        const response = await fetch(
          `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(cityName)}&fields=nom,code,codesPostaux,codeDepartement,codeRegion,departement,region&limit=1`
        );
        const data = await response.json();

        if (data && data.length > 0) {
          const city = data[0];
          const cityData = {
            nom: city.nom,
            departement: `${city.codeDepartement} - ${city.departement.nom}`,
            region: city.region.nom,
            code_postal: city.codesPostaux[0] || "",
          };

          const { error } = await supabase.functions.invoke("generate-city-page", {
            body: cityData,
          });

          if (error) throw error;
          successCount++;
        }
      } catch (error) {
        console.error(`Error generating ${cityName}:`, error);
        errorCount++;
      }

      // Petit délai entre chaque génération pour éviter la surcharge
      if (i < selectedBatchCities.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    toast({
      title: "Génération terminée",
      description: `${successCount} ville(s) générée(s) avec succès${errorCount > 0 ? `, ${errorCount} échec(s)` : ""}`,
    });

    setGenerating(false);
    setOpenBatchDialog(false);
    setSelectedBatchCities([]);
    setBatchRegion("");
    setBatchProgress({ current: 0, total: 0 });
    fetchCities();
  };

  const handleQuickGenerate = async (cityName: string) => {
    setGenerating(true);
    try {
      const response = await fetch(
        `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(cityName)}&fields=nom,code,codesPostaux,codeDepartement,codeRegion,departement,region&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const city = data[0];
        const cityData = {
          nom: city.nom,
          departement: `${city.codeDepartement} - ${city.departement.nom}`,
          region: city.region.nom,
          code_postal: city.codesPostaux[0] || "",
        };

        const { error } = await supabase.functions.invoke("generate-city-page", {
          body: cityData,
        });

        if (error) throw error;

        toast({
          title: "Succès",
          description: `Page de ${cityName} générée avec succès !`,
        });

        fetchCities();
      }
    } catch (error) {
      console.error("Error generating city:", error);
      toast({
        title: "Erreur",
        description: `Impossible de générer la page de ${cityName}`,
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerateCity = async (city: CityPage) => {
    if (!confirm(`Régénérer le contenu de ${city.nom} ? Le contenu actuel sera remplacé.`)) return;

    setGenerating(true);
    try {
      // Fetch fresh city info from API
      const response = await fetch(
        `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(city.nom)}&fields=nom,code,codesPostaux,codeDepartement,codeRegion,departement,region&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const cityData = {
          nom: data[0].nom,
          departement: `${data[0].codeDepartement} - ${data[0].departement.nom}`,
          region: data[0].region.nom,
          code_postal: data[0].codesPostaux[0] || "",
        };

        // Delete existing city page first
        await supabase.from("city_pages").delete().eq("id", city.id);

        // Generate new content
        const { error } = await supabase.functions.invoke("generate-city-page", {
          body: cityData,
        });

        if (error) throw error;

        toast({
          title: "Succès",
          description: `Contenu de ${city.nom} régénéré avec succès !`,
        });

        fetchCities();
      }
    } catch (error) {
      console.error("Error regenerating city:", error);
      toast({
        title: "Erreur",
        description: `Impossible de régénérer ${city.nom}`,
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const openDeleteDialog = (city: CityPage) => {
    setCityToDelete(city);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!cityToDelete) return;

    try {
      const { error } = await supabase
        .from("city_pages")
        .delete()
        .eq("id", cityToDelete.id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Ville supprimée",
      });

      fetchCities();
    } catch (error) {
      console.error("Error deleting city:", error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la ville",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setCityToDelete(null);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "published" ? "draft" : "published";

    try {
      const { error } = await supabase
        .from("city_pages")
        .update({ statut: newStatus })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: `Page ${newStatus === "published" ? "publiée" : "mise en brouillon"}`,
      });

      fetchCities();
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive",
      });
    }
  };

  const statsByRegion = cities.reduce((acc, city) => {
    acc[city.region] = (acc[city.region] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent">
          Pages Villes
        </h1>
        <p className="text-muted-foreground">Générez et gérez vos pages de villes optimisées pour le SEO local</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-primary/20 hover:border-primary/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="text-3xl font-bold bg-gradient-to-br from-primary to-teal-400 bg-clip-text text-transparent">
                {cities.length}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Villes totales</div>
          </div>
        </Card>
        
        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-green-500/20 hover:border-green-500/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                <Globe className="h-5 w-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold bg-gradient-to-br from-green-400 to-green-500 bg-clip-text text-transparent">
                {cities.filter(c => c.statut === "published").length}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Publiées</div>
          </div>
        </Card>
        
        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-yellow-500/20 hover:border-yellow-500/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-yellow-500/10 group-hover:bg-yellow-500/20 transition-colors">
                <Edit className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold bg-gradient-to-br from-yellow-400 to-yellow-500 bg-clip-text text-transparent">
                {cities.filter(c => c.statut === "draft").length}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Brouillons</div>
          </div>
        </Card>
        
        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-blue-500/20 hover:border-blue-500/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                <Layers className="h-5 w-5 text-blue-400" />
              </div>
              <div className="text-3xl font-bold bg-gradient-to-br from-blue-400 to-blue-500 bg-clip-text text-transparent">
                {Object.keys(statsByRegion).length}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Régions</div>
          </div>
        </Card>
      </div>

      {/* Suggestions intelligentes */}
      <Card className="p-6 bg-gradient-to-br from-card via-navy-medium to-navy-light border-primary/20 shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 shadow-lg shadow-primary/20">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent">
              Suggestions rapides
            </h3>
            <p className="text-sm text-muted-foreground">Générez rapidement des pages pour ces grandes villes</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(POPULAR_CITIES_BY_REGION).slice(0, 3).map(([region, cityNames]) => (
            <Card key={region} className="p-4 bg-gradient-to-br from-navy-medium to-navy-light border-primary/20 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300">
              <div className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-primary/10">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                {region}
              </div>
              <div className="flex flex-wrap gap-2">
                {cityNames.slice(0, 4).map(cityName => {
                  const cityExists = cities.some(c => c.nom === cityName);
                  return (
                    <Button
                      key={cityName}
                      size="sm"
                      variant={cityExists ? "secondary" : "outline"}
                      disabled={generating || cityExists}
                      onClick={() => handleQuickGenerate(cityName)}
                      className="text-xs hover:bg-primary/10 hover:border-primary hover:text-primary transition-all"
                    >
                      {cityName}
                    </Button>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* Filters and Actions */}
      <Card className="p-6 bg-gradient-to-br from-card to-navy-light border-primary/20 shadow-lg">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <Label htmlFor="search" className="text-sm font-medium mb-2 block">Rechercher</Label>
            <Input
              id="search"
              placeholder="Nom ou département..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-10"
            />
          </div>
          <div className="w-full md:w-48">
            <Label htmlFor="region" className="text-sm font-medium mb-2 block">Région</Label>
            <Select value={filterRegion} onValueChange={setFilterRegion}>
              <SelectTrigger id="region" className="h-10">
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">Toutes les régions</SelectItem>
                {REGIONS_FRANCE.map(region => (
                  <SelectItem key={region} value={region}>{region}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-40">
            <Label htmlFor="statut" className="text-sm font-medium mb-2 block">Statut</Label>
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger id="statut" className="h-10">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="published">Publiées</SelectItem>
                <SelectItem value="draft">Brouillons</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button 
            onClick={() => setOpenBatchDialog(true)} 
            variant="secondary" 
            className="w-full md:w-auto h-10 hover:bg-secondary/80"
          >
            <Layers className="mr-2 h-4 w-4" />
            Génération batch
          </Button>
          <Button 
            onClick={() => setOpenDialog(true)} 
            className="w-full md:w-auto h-10 bg-primary hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Générer une ville
          </Button>
        </div>
      </Card>

      {/* Cities Table */}
      <Card className="bg-gradient-to-br from-card to-navy-light border-primary/20 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-primary/20 bg-gradient-to-r from-navy-medium to-navy-light">
                <TableHead className="font-semibold text-foreground">Ville</TableHead>
                <TableHead className="font-semibold text-foreground">Département</TableHead>
                <TableHead className="font-semibold text-foreground">Région</TableHead>
                <TableHead className="font-semibold text-foreground">Statut</TableHead>
                <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <MapPin className="h-12 w-12 opacity-30" />
                      <p className="text-sm">Aucune ville trouvée</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCities.map((city) => (
                  <TableRow 
                    key={city.id} 
                    className="hover:bg-primary/5 transition-all duration-200 border-primary/10 group"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                          <MapPin className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-foreground">{city.nom}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{city.departement}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{city.region}</TableCell>
                    <TableCell>
                      <Badge
                        variant={city.statut === "published" ? "default" : "secondary"}
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => handleToggleStatus(city.id, city.statut)}
                      >
                        {city.statut === "published" ? "Publiée" : "Brouillon"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRegenerateCity(city)}
                          disabled={generating}
                          className="hover:bg-primary/10 hover:text-primary"
                          title="Régénérer le contenu"
                        >
                          <RefreshCw className={cn("h-4 w-4", generating && "animate-spin")} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setPreviewCity(city)}
                          className="hover:bg-primary/10 hover:text-primary"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openDeleteDialog(city)}
                          className="hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Generate Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Générer une page ville</DialogTitle>
            <DialogDescription>
              Tapez le nom d'une ville et l'IA générera un contenu unique optimisé SEO.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="nom">Nom de la ville</Label>
              <Input
                id="nom"
                value={formData.nom}
                onChange={(e) => {
                  setFormData({ nom: e.target.value });
                  searchCityInfo(e.target.value);
                }}
                placeholder="Ex: Marseille"
                className="mb-2"
              />
              {searchingCity && (
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Recherche en cours...
                </p>
              )}
            </div>

            {cityInfo.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">
                  Sélectionnez la bonne ville ({cityInfo.length} résultat{cityInfo.length > 1 ? 's' : ''})
                </Label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {cityInfo.map((city, index) => (
                    <Card
                      key={index}
                      className={`p-4 cursor-pointer transition-all hover:border-primary ${
                        selectedCity?.nom === city.nom && selectedCity?.departement === city.departement
                          ? 'bg-primary/10 border-primary'
                          : 'bg-card border-border'
                      }`}
                      onClick={() => setSelectedCity(city)}
                    >
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                          <span className="font-semibold text-base">{city.nom}</span>
                        </div>
                        <div className="text-muted-foreground space-y-1 pl-6">
                          <p>📍 {city.departement}</p>
                          <p>🗺️ {city.region}</p>
                          {city.code_postal && <p>📮 {city.code_postal}</p>}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setOpenDialog(false);
                setFormData({ nom: "" });
                setCityInfo([]);
                setSelectedCity(null);
              }} 
              disabled={generating}
            >
              Annuler
            </Button>
            <Button onClick={handleGenerate} disabled={generating || !selectedCity}>
              {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Générer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch Generation Dialog */}
      <Dialog open={openBatchDialog} onOpenChange={setOpenBatchDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Génération batch de villes</DialogTitle>
            <DialogDescription>
              Sélectionnez une région et les villes à générer en masse
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="batch-region">Région</Label>
              <Select 
                value={batchRegion} 
                onValueChange={(value) => {
                  setBatchRegion(value);
                  setSelectedBatchCities([]);
                }}
              >
                <SelectTrigger id="batch-region">
                  <SelectValue placeholder="Choisir une région" />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS_FRANCE.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {batchRegion && POPULAR_CITIES_BY_REGION[batchRegion] && (
              <div>
                <Label className="text-sm font-medium mb-3 block">
                  Villes populaires ({POPULAR_CITIES_BY_REGION[batchRegion].length})
                </Label>
                <ScrollArea className="h-64 border rounded-lg p-4 bg-muted/20">
                  <div className="space-y-3">
                    {POPULAR_CITIES_BY_REGION[batchRegion].map(city => {
                      const cityExists = cities.some(c => c.nom === city);
                      return (
                        <div key={city} className="flex items-center space-x-2">
                          <Checkbox
                            id={`city-${city}`}
                            checked={selectedBatchCities.includes(city)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedBatchCities([...selectedBatchCities, city]);
                              } else {
                                setSelectedBatchCities(selectedBatchCities.filter(c => c !== city));
                              }
                            }}
                            disabled={generating || cityExists}
                          />
                          <label
                            htmlFor={`city-${city}`}
                            className={cn(
                              "text-sm font-medium leading-none cursor-pointer",
                              cityExists && "opacity-50 line-through",
                              generating && "cursor-not-allowed opacity-70"
                            )}
                          >
                            {city} {cityExists && "(déjà générée)"}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const availableCities = POPULAR_CITIES_BY_REGION[batchRegion].filter(
                        city => !cities.some(c => c.nom === city)
                      );
                      setSelectedBatchCities(availableCities);
                    }}
                    disabled={generating}
                  >
                    Tout sélectionner
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedBatchCities([])}
                    disabled={generating}
                  >
                    Tout désélectionner
                  </Button>
                </div>
              </div>
            )}

            {generating && batchProgress.total > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Génération en cours...</span>
                  <span>{batchProgress.current} / {batchProgress.total}</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-primary h-full transition-all duration-300"
                    style={{ width: `${(batchProgress.current / batchProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setOpenBatchDialog(false);
                setSelectedBatchCities([]);
                setBatchRegion("");
              }} 
              disabled={generating}
            >
              Annuler
            </Button>
            <Button 
              onClick={handleBatchGenerate} 
              disabled={generating || selectedBatchCities.length === 0}
            >
              {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Générer {selectedBatchCities.length > 0 && `(${selectedBatchCities.length})`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewCity} onOpenChange={(open) => !open && setPreviewCity(null)}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Prévisualisation : {previewCity?.nom}</DialogTitle>
            <DialogDescription>
              Vérifiez le contenu avant publication
            </DialogDescription>
          </DialogHeader>
          
          {previewCity && (
            <div className="space-y-6">
              {/* Hero Image */}
              {previewCity.hero_image && (
                <div className="w-full h-72 rounded-lg overflow-hidden border">
                  <img 
                    src={previewCity.hero_image} 
                    alt={`Hero ${previewCity.nom}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Meta Info */}
              <div className="space-y-3 border-b pb-4">
                <div>
                  <div className="text-sm font-semibold text-muted-foreground mb-1">Meta Title</div>
                  <p className="text-sm">{previewCity.meta_title}</p>
                </div>
                <div>
                  <div className="text-sm font-semibold text-muted-foreground mb-1">Meta Description</div>
                  <p className="text-sm text-muted-foreground">{previewCity.meta_description}</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline">{previewCity.departement}</Badge>
                  <Badge variant="outline">{previewCity.region}</Badge>
                  <Badge variant={previewCity.statut === "published" ? "default" : "secondary"}>
                    {previewCity.statut === "published" ? "Publiée" : "Brouillon"}
                  </Badge>
                </div>
              </div>

              {/* Content */}
              <div className="border rounded-lg p-6 bg-muted/30">
                <div className="text-sm font-semibold text-muted-foreground mb-3">Contenu généré</div>
                <div 
                  className="prose prose-sm max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(previewCity.contenu) }}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                {previewCity.statut !== 'published' && (
                  <Button
                    onClick={() => {
                      handleToggleStatus(previewCity.id, previewCity.statut);
                      setPreviewCity(null);
                    }}
                    className="gap-2"
                  >
                    <Globe className="w-4 h-4" />
                    Publier
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    const url = `${window.location.origin}/ville/${previewCity.slug}`;
                    window.open(url, '_blank');
                  }}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Voir la page
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPreviewCity(null)}
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Supprimer la ville"
        itemName={cityToDelete?.nom}
      />
    </div>
  );
};