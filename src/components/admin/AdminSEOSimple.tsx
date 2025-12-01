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
import { Plus, Trash2, Pencil, FileText, Globe, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const AdminSEOSimple = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSEO, setEditingSEO] = useState<any>(null);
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
      toast.success("Page SEO ajoutée");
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
      toast.success("Page SEO mise à jour");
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
      toast.success("Page SEO supprimée");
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

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const calculateScore = (seo: any) => {
    let score = 0;
    if (seo.title && seo.title.length >= 30 && seo.title.length <= 60) score += 35;
    else if (seo.title) score += 20;
    
    if (seo.description && seo.description.length >= 120 && seo.description.length <= 160) score += 35;
    else if (seo.description) score += 20;
    
    if (seo.keywords) score += 15;
    if (seo.og_image) score += 10;
    if (seo.canonical_url) score += 5;
    
    return score;
  };

  // Pages communes à configurer
  const commonPages = [
    { path: "/", name: "Accueil" },
    { path: "/services", name: "Services" },
    { path: "/tarifs", name: "Tarifs" },
    { path: "/projets", name: "Projets" },
    { path: "/blog", name: "Blog" },
    { path: "/contact", name: "Contact" },
    { path: "/a-propos", name: "À propos" },
  ];

  const configuredPaths = seoSettings?.map(s => s.page_path) || [];
  const unconfiguredPages = commonPages.filter(p => !configuredPaths.includes(p.path));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            <Globe className="inline-block w-8 h-8 mr-2" />
            SEO - Référencement
          </h1>
          <p className="text-muted-foreground">Gérez les métadonnées SEO de vos pages</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingSEO(null); }}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une page
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingSEO ? "Modifier" : "Ajouter"} une page</DialogTitle>
              <DialogDescription>
                Configurez les métadonnées SEO pour une page
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Chemin de la page *</Label>
                <Input
                  value={formData.page_path}
                  onChange={(e) => setFormData({ ...formData, page_path: e.target.value })}
                  placeholder="/ma-page"
                  required
                  disabled={!!editingSEO}
                />
                <p className="text-xs text-muted-foreground mt-1">Ex: / pour l'accueil, /contact, /blog, etc.</p>
              </div>

              <div>
                <Label>Titre SEO (30-60 caractères) *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Mon Titre SEO"
                  required
                  maxLength={60}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.title.length}/60 caractères
                </p>
              </div>

              <div>
                <Label>Description (120-160 caractères) *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Description de la page pour les moteurs de recherche"
                  required
                  maxLength={160}
                  rows={3}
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
                  placeholder="mot-clé1, mot-clé2, mot-clé3"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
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

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pages configurées</CardTitle>
            <FileText className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{seoSettings?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Score moyen</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {seoSettings?.length
                ? Math.round(seoSettings.reduce((acc, s) => acc + calculateScore(s), 0) / seoSettings.length)
                : 0}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pages à configurer</CardTitle>
            <Globe className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{unconfiguredPages.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Pages non configurées */}
      {unconfiguredPages.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-900">Pages principales à configurer</CardTitle>
            <CardDescription className="text-orange-700">
              Ces pages importantes n'ont pas encore de configuration SEO
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {unconfiguredPages.map((page) => (
                <Button
                  key={page.path}
                  variant="outline"
                  className="justify-start"
                  onClick={() => {
                    setFormData({ ...formData, page_path: page.path });
                    setIsDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {page.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pages configurées */}
      <Card>
        <CardHeader>
          <CardTitle>Toutes les pages configurées</CardTitle>
          <CardDescription>Gérez le SEO de vos pages</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Chargement...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Page</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {seoSettings?.map((seo) => {
                  const score = calculateScore(seo);
                  return (
                    <TableRow key={seo.id}>
                      <TableCell className="font-medium">{seo.page_path}</TableCell>
                      <TableCell className="max-w-xs truncate">{seo.title || "-"}</TableCell>
                      <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                        {seo.description || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={score >= 80 ? "default" : score >= 60 ? "secondary" : "destructive"}>
                          {score}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(seo)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm("Supprimer cette configuration ?")) {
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

      {/* Conseils SEO */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-900">💡 Conseils SEO</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-blue-900">
          <p>✅ <strong>Titre :</strong> 30-60 caractères, incluez vos mots-clés principaux</p>
          <p>✅ <strong>Description :</strong> 120-160 caractères, incitez au clic</p>
          <p>✅ <strong>Mots-clés :</strong> 3-5 mots-clés pertinents pour la page</p>
          <p>✅ <strong>Unicité :</strong> Chaque page doit avoir un titre et une description uniques</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSEOSimple;
