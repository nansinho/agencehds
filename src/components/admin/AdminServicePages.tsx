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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Eye, Loader2, Globe, Sparkles, RefreshCw, FileText, MapPin, Search } from "lucide-react";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface ServicePage {
  id: string;
  service_type: string;
  service_name: string;
  city_name: string;
  city_slug: string;
  slug: string;
  meta_title: string;
  statut: "draft" | "published";
  created_at: string;
  updated_at: string;
}

const SERVICE_TYPES: Record<string, string> = {
  "creation-site": "Création de site",
  "ecommerce": "E-commerce",
  "refonte": "Refonte de site",
  "application-web": "Application web",
  "maintenance": "Maintenance",
  "referencement": "Référencement SEO",
};

export const AdminServicePages = () => {
  const { toast } = useToast();
  const [pages, setPages] = useState<ServicePage[]>([]);
  const [filteredPages, setFilteredPages] = useState<ServicePage[]>([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterService, setFilterService] = useState<string>("all");
  const [filterStatut, setFilterStatut] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<ServicePage | null>(null);

  useEffect(() => {
    fetchPages();
  }, []);

  useEffect(() => {
    filterPages();
  }, [pages, searchTerm, filterService, filterStatut]);

  const fetchPages = async () => {
    try {
      const { data, error } = await supabase
        .from("service_pages")
        .select("*")
        .order("city_name", { ascending: true })
        .order("service_type", { ascending: true });

      if (error) throw error;
      setPages((data || []) as ServicePage[]);
    } catch (error) {
      console.error("Error fetching service pages:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les pages services",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterPages = () => {
    let filtered = [...pages];

    if (searchTerm) {
      filtered = filtered.filter(page =>
        page.city_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        page.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        page.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterService && filterService !== "all") {
      filtered = filtered.filter(page => page.service_type === filterService);
    }

    if (filterStatut && filterStatut !== "all") {
      filtered = filtered.filter(page => page.statut === filterStatut);
    }

    setFilteredPages(filtered);
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "published" ? "draft" : "published";

    try {
      const { error } = await supabase
        .from("service_pages")
        .update({ statut: newStatus })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: `Page ${newStatus === "published" ? "publiée" : "mise en brouillon"}`,
      });

      fetchPages();
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive",
      });
    }
  };

  const handleRegenerate = async (page: ServicePage) => {
    setRegenerating(page.id);
    try {
      // Delete existing page first
      await supabase.from("service_pages").delete().eq("id", page.id);

      // Regenerate via edge function
      const { error } = await supabase.functions.invoke("generate-service-page", {
        body: {
          serviceType: page.service_type,
          serviceName: page.service_name,
          cityName: page.city_name,
          citySlug: page.city_slug,
          departement: "Bouches-du-Rhône",
          region: "Provence-Alpes-Côte d'Azur",
        },
      });

      if (error) throw error;

      toast({
        title: "Succès",
        description: `Page "${page.service_name} à ${page.city_name}" régénérée`,
      });

      fetchPages();
    } catch (error) {
      console.error("Error regenerating page:", error);
      toast({
        title: "Erreur",
        description: "Impossible de régénérer la page",
        variant: "destructive",
      });
    } finally {
      setRegenerating(null);
    }
  };

  const openDeleteDialog = (page: ServicePage) => {
    setPageToDelete(page);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!pageToDelete) return;

    try {
      const { error } = await supabase
        .from("service_pages")
        .delete()
        .eq("id", pageToDelete.id);

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Page supprimée",
      });

      fetchPages();
    } catch (error) {
      console.error("Error deleting page:", error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la page",
        variant: "destructive",
      });
    } finally {
      setDeleteDialogOpen(false);
      setPageToDelete(null);
    }
  };

  const publishAll = async () => {
    try {
      const { error } = await supabase
        .from("service_pages")
        .update({ statut: "published" })
        .eq("statut", "draft");

      if (error) throw error;

      toast({
        title: "Succès",
        description: "Toutes les pages brouillon ont été publiées",
      });

      fetchPages();
    } catch (error) {
      console.error("Error publishing all:", error);
      toast({
        title: "Erreur",
        description: "Impossible de publier toutes les pages",
        variant: "destructive",
      });
    }
  };

  // Stats
  const totalPages = pages.length;
  const publishedPages = pages.filter(p => p.statut === "published").length;
  const draftPages = pages.filter(p => p.statut === "draft").length;
  const uniqueCities = [...new Set(pages.map(p => p.city_name))].length;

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
          Pages Services Localisées
        </h1>
        <p className="text-muted-foreground">Gérez vos pages services optimisées pour le SEO local par ville</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-primary/20 hover:border-primary/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="text-3xl font-bold bg-gradient-to-br from-primary to-teal-400 bg-clip-text text-transparent">
                {totalPages}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Pages totales</div>
          </div>
        </Card>

        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-green-500/20 hover:border-green-500/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                <Globe className="h-5 w-5 text-green-500" />
              </div>
              <div className="text-3xl font-bold text-green-500">
                {publishedPages}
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
                <Sparkles className="h-5 w-5 text-yellow-500" />
              </div>
              <div className="text-3xl font-bold text-yellow-500">
                {draftPages}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Brouillons</div>
          </div>
        </Card>

        <Card className="relative overflow-hidden group bg-gradient-to-br from-card to-navy-light border-teal-500/20 hover:border-teal-500/40 transition-all duration-300 shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2.5 rounded-xl bg-teal-500/10 group-hover:bg-teal-500/20 transition-colors">
                <MapPin className="h-5 w-5 text-teal-500" />
              </div>
              <div className="text-3xl font-bold text-teal-500">
                {uniqueCities}
              </div>
            </div>
            <div className="text-sm font-medium text-foreground/80">Villes ciblées</div>
          </div>
        </Card>
      </div>

      {/* Filters & Actions */}
      <Card className="p-6 bg-card border-border/50">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par ville ou service..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background"
              />
            </div>
            <Select value={filterService} onValueChange={setFilterService}>
              <SelectTrigger className="w-[180px] bg-background">
                <SelectValue placeholder="Type de service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les services</SelectItem>
                {Object.entries(SERVICE_TYPES).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatut} onValueChange={setFilterStatut}>
              <SelectTrigger className="w-[140px] bg-background">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="published">Publiés</SelectItem>
                <SelectItem value="draft">Brouillons</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {draftPages > 0 && (
            <Button onClick={publishAll} className="bg-green-600 hover:bg-green-700">
              <Globe className="mr-2 h-4 w-4" />
              Publier tout ({draftPages})
            </Button>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden border-border/50">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="font-semibold">Ville</TableHead>
              <TableHead className="font-semibold">Service</TableHead>
              <TableHead className="font-semibold">Slug</TableHead>
              <TableHead className="font-semibold">Statut</TableHead>
              <TableHead className="font-semibold">Créé le</TableHead>
              <TableHead className="text-right font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  Aucune page service trouvée
                </TableCell>
              </TableRow>
            ) : (
              filteredPages.map((page) => (
                <TableRow key={page.id} className="group hover:bg-muted/20">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      {page.city_name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                      {SERVICE_TYPES[page.service_type] || page.service_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    /services/{page.slug}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={page.statut === "published" ? "default" : "secondary"}
                      className={page.statut === "published" 
                        ? "bg-green-500/20 text-green-400 hover:bg-green-500/30" 
                        : "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"}
                    >
                      {page.statut === "published" ? "Publié" : "Brouillon"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(page.created_at).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.open(`/services/${page.slug}`, "_blank")}
                        title="Voir la page"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleStatus(page.id, page.statut)}
                        title={page.statut === "published" ? "Dépublier" : "Publier"}
                      >
                        <Globe className={`h-4 w-4 ${page.statut === "published" ? "text-green-500" : "text-muted-foreground"}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRegenerate(page)}
                        disabled={regenerating === page.id}
                        title="Régénérer avec IA"
                      >
                        {regenerating === page.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(page)}
                        title="Supprimer"
                        className="text-destructive hover:text-destructive"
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

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Supprimer cette page service"
        description={`Êtes-vous sûr de vouloir supprimer la page "${pageToDelete?.service_name} à ${pageToDelete?.city_name}" ? Cette action est irréversible.`}
      />
    </div>
  );
};
