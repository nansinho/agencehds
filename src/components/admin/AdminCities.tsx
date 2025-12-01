import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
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
import { Plus, Edit, Trash2, Eye, Loader2, MapPin, Globe } from "lucide-react";
import { Label } from "@/components/ui/label";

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

export const AdminCities = () => {
  const { toast } = useToast();
  const [cities, setCities] = useState<CityPage[]>([]);
  const [filteredCities, setFilteredCities] = useState<CityPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [previewCity, setPreviewCity] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRegion, setFilterRegion] = useState<string>("all");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  
  const [formData, setFormData] = useState({
    nom: "",
  });
  const [cityInfo, setCityInfo] = useState<any[]>([]);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [searchingCity, setSearchingCity] = useState(false);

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
      setCityInfo(null);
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
        setCityInfo(null);
        toast({
          title: "Ville non trouvée",
          description: "Impossible de trouver cette ville dans la base française",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error searching city:", error);
      setCityInfo(null);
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

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette ville ?")) return;

    try {
      const { error } = await supabase
        .from("city_pages")
        .delete()
        .eq("id", id);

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
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-2xl font-bold text-primary">{cities.length}</div>
          <div className="text-sm text-muted-foreground">Villes totales</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-bold text-green-600">
            {cities.filter(c => c.statut === "published").length}
          </div>
          <div className="text-sm text-muted-foreground">Publiées</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-bold text-yellow-600">
            {cities.filter(c => c.statut === "draft").length}
          </div>
          <div className="text-sm text-muted-foreground">Brouillons</div>
        </Card>
        <Card className="p-4">
          <div className="text-2xl font-bold text-blue-600">
            {Object.keys(statsByRegion).length}
          </div>
          <div className="text-sm text-muted-foreground">Régions</div>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <Label htmlFor="search">Rechercher</Label>
            <Input
              id="search"
              placeholder="Nom ou département..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full md:w-48">
            <Label htmlFor="region">Région</Label>
            <Select value={filterRegion} onValueChange={setFilterRegion}>
              <SelectTrigger id="region">
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les régions</SelectItem>
                {REGIONS_FRANCE.map(region => (
                  <SelectItem key={region} value={region}>{region}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-40">
            <Label htmlFor="statut">Statut</Label>
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger id="statut">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="published">Publiées</SelectItem>
                <SelectItem value="draft">Brouillons</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => setOpenDialog(true)} className="w-full md:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Générer une ville
          </Button>
        </div>
      </Card>

      {/* Cities Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ville</TableHead>
              <TableHead>Département</TableHead>
              <TableHead>Région</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Aucune ville trouvée
                </TableCell>
              </TableRow>
            ) : (
              filteredCities.map((city) => (
                <TableRow key={city.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {city.nom}
                    </div>
                  </TableCell>
                  <TableCell>{city.departement}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{city.region}</TableCell>
                  <TableCell>
                    <Badge
                      variant={city.statut === "published" ? "default" : "secondary"}
                      className="cursor-pointer"
                      onClick={() => handleToggleStatus(city.id, city.statut)}
                    >
                      {city.statut === "published" ? "Publiée" : "Brouillon"}
                    </Badge>
                  </TableCell>
                   <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setPreviewCity(city)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(city.id)}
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
                  dangerouslySetInnerHTML={{ __html: previewCity.contenu }}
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
                  onClick={() => window.open(`/agence-web-${previewCity.slug}`, '_blank')}
                >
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
    </div>
  );
};