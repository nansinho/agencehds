import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, FileText, Globe, TrendingUp, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GoogleSnippetPreview } from "./GoogleSnippetPreview";
import { SEOAnalyzer } from "./seo/SEOAnalyzer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BulkSEOAnalyzer } from "./seo/BulkSEOAnalyzer";

const AdminSEOSimple = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSEO, setEditingSEO] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    page_path: "",
    title: "",
    description: "",
    keywords: "",
  });

  const { data: seoSettings, isLoading } = useQuery({
    queryKey: ["admin-seo-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("*")
        .order("page_path");
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("seo_settings").insert([data]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-seo-settings"] });
      toast.success("Configuration SEO ajoutée");
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const { error } = await supabase
        .from("seo_settings")
        .update(data)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-seo-settings"] });
      toast.success("Configuration SEO mise à jour");
      setIsDialogOpen(false);
      setEditingSEO(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("seo_settings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-seo-settings"] });
      toast.success("Configuration SEO supprimée");
    },
  });

  const resetForm = () => {
    setFormData({
      page_path: "",
      title: "",
      description: "",
      keywords: "",
    });
  };

  const handleEdit = (seo: any) => {
    setEditingSEO(seo);
    setFormData({
      page_path: seo.page_path,
      title: seo.title || "",
      description: seo.description || "",
      keywords: seo.keywords || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSEO) {
      updateMutation.mutate({ id: editingSEO.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const generateWithAI = async () => {
    if (!formData.page_path) {
      toast.error("Veuillez d'abord saisir le chemin de la page");
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-blog-content", {
        body: {
          prompt: `Génère un titre SEO optimisé (50-60 caractères) et une meta description (150-160 caractères) pour une page web française située à l'URL "${formData.page_path}". 
          
Format de réponse UNIQUEMENT :
TITRE: [ton titre]
DESCRIPTION: [ta description]`,
        },
      });

      if (error) throw error;

      const content = data.content || "";
      const titleMatch = content.match(/TITRE:\s*(.+)/i);
      const descMatch = content.match(/DESCRIPTION:\s*(.+)/i);

      if (titleMatch && descMatch) {
        setFormData({
          ...formData,
          title: titleMatch[1].trim(),
          description: descMatch[1].trim(),
        });
        toast.success("Contenu SEO généré avec succès");
      } else {
        toast.error("Format de réponse invalide");
      }
    } catch (error: any) {
      console.error("Error generating SEO:", error);
      toast.error("Erreur lors de la génération: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateScore = (seo: any) => {
    let score = 0;
    if (seo.title && seo.title.length >= 30 && seo.title.length <= 60) score += 40;
    else if (seo.title) score += 20;
    
    if (seo.description && seo.description.length >= 120 && seo.description.length <= 160) score += 40;
    else if (seo.description) score += 20;
    
    if (seo.keywords) score += 20;
    
    return score;
  };

  const commonPages = [
    { path: "/", name: "Accueil" },
    { path: "/services", name: "Services" },
    { path: "/tarifs", name: "Tarifs" },
    { path: "/projets", name: "Projets" },
    { path: "/blog", name: "Blog" },
    { path: "/contact", name: "Contact" },
  ];

  const configuredPaths = seoSettings?.map(s => s.page_path) || [];
  const unconfiguredPages = commonPages.filter(p => !configuredPaths.includes(p.path));
  const avgScore = seoSettings?.length
    ? Math.round(seoSettings.reduce((acc, s) => acc + calculateScore(s), 0) / seoSettings.length)
    : 0;

  return (
    <Tabs defaultValue="pages" className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">SEO & Référencement</h1>
          <p className="text-muted-foreground">Optimisez le référencement de toutes vos pages</p>
        </div>
      </div>

      <TabsList className="grid w-full max-w-md grid-cols-2">
        <TabsTrigger value="pages">Gestion des pages</TabsTrigger>
        <TabsTrigger value="analysis">Analyse globale</TabsTrigger>
      </TabsList>

      <TabsContent value="pages" className="space-y-6">
        {/* Header with Add Button */}
        <div className="flex items-center justify-end">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setEditingSEO(null); }}>
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle page
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingSEO ? "Modifier" : "Ajouter"} une page</DialogTitle>
                <DialogDescription>
                  Configurez les métadonnées SEO pour optimiser votre référencement
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-6">
                  {/* Form Section */}
                  <div className="space-y-4">
                    <div>
                      <Label>Chemin de la page *</Label>
                      <Input
                        value={formData.page_path}
                        onChange={(e) => setFormData({ ...formData, page_path: e.target.value })}
                        placeholder="/ma-page"
                        required
                        disabled={!!editingSEO}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label>Titre SEO *</Label>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={generateWithAI}
                          disabled={isGenerating}
                        >
                          <Sparkles className="w-3 h-3 mr-1" />
                          {isGenerating ? "Génération..." : "Générer avec IA"}
                        </Button>
                      </div>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="Titre optimisé pour le SEO"
                        required
                        maxLength={60}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {formData.title.length}/60 caractères
                      </p>
                    </div>

                    <div>
                      <Label>Meta Description *</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Description engageante pour les résultats de recherche"
                        required
                        maxLength={160}
                        rows={4}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {formData.description.length}/160 caractères
                      </p>
                    </div>

                    <div>
                      <Label>Mots-clés (séparés par des virgules)</Label>
                      <Input
                        value={formData.keywords}
                        onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                        placeholder="web, développement, seo"
                      />
                    </div>
                  </div>

                  {/* Preview & Analysis Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <GoogleSnippetPreview 
                      title={formData.title}
                      description={formData.description}
                      url={formData.page_path}
                    />
                    
                    <SEOAnalyzer
                      title={formData.title}
                      description={formData.description}
                      keywords={formData.keywords}
                      url={formData.page_path}
                      content=""
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit">
                    {editingSEO ? "Mettre à jour" : "Ajouter"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pages configurées</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{seoSettings?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {unconfiguredPages.length} page{unconfiguredPages.length > 1 ? 's' : ''} à configurer
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Score moyen</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{avgScore}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {avgScore >= 80 ? "Excellent" : avgScore >= 60 ? "Bon" : "À améliorer"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pages optimisées</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {seoSettings?.filter(s => calculateScore(s) >= 80).length || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Score ≥ 80%</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Génération IA</CardTitle>
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">Activée</div>
              <p className="text-xs text-muted-foreground mt-1">Optimisation automatique</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions for Unconfigured Pages */}
        {unconfiguredPages.length > 0 && (
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive">Pages principales non configurées</CardTitle>
              <CardDescription>Ces pages importantes n'ont pas de configuration SEO</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {unconfiguredPages.map((page) => (
                  <Button
                    key={page.path}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFormData({ ...formData, page_path: page.path });
                      setIsDialogOpen(true);
                    }}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    {page.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pages Table */}
        <Card>
          <CardHeader>
            <CardTitle>Toutes les pages</CardTitle>
            <CardDescription>Gérez et optimisez le SEO de vos pages</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Chargement...</div>
            ) : seoSettings?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune page configurée</p>
                <p className="text-sm mt-2">Commencez par ajouter votre première page</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Page</TableHead>
                    <TableHead>Titre</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {seoSettings?.map((seo) => {
                    const score = calculateScore(seo);
                    return (
                      <TableRow key={seo.id}>
                        <TableCell className="font-mono text-sm">{seo.page_path}</TableCell>
                        <TableCell className="max-w-xs truncate">{seo.title || "-"}</TableCell>
                        <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                          {seo.description || "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={score >= 80 ? "default" : score >= 60 ? "secondary" : "destructive"}>
                            {score}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(seo)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (confirm("Supprimer cette configuration SEO ?")) {
                                  deleteMutation.mutate(seo.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="analysis">
        <BulkSEOAnalyzer />
      </TabsContent>
    </Tabs>
  );
};

export default AdminSEOSimple;
