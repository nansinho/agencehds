import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Download, AlertCircle, RefreshCw, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SitemapGenerator } from "../SitemapGenerator";

export const SEOSettings = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSEO, setEditingSEO] = useState<any>(null);
  const [formData, setFormData] = useState({
    page_path: "",
    title: "",
    description: "",
    keywords: "",
  });

  const { data: seoPages, isLoading } = useQuery({
    queryKey: ["admin-seo"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("*")
        .order("page_path", { ascending: true });
      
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
      queryClient.invalidateQueries({ queryKey: ["admin-seo"] });
      toast.success("Configuration SEO créée");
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
      queryClient.invalidateQueries({ queryKey: ["admin-seo"] });
      toast.success("Configuration mise à jour");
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
      queryClient.invalidateQueries({ queryKey: ["admin-seo"] });
      toast.success("Configuration supprimée");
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
    { path: "/", label: "Accueil" },
    { path: "/services", label: "Services" },
    { path: "/a-propos", label: "À propos" },
    { path: "/projets", label: "Projets" },
    { path: "/tarifs", label: "Tarifs" },
    { path: "/contact", label: "Contact" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Configuration SEO</h2>
          <p className="text-muted-foreground">
            Optimisez les titres et descriptions de vos pages pour Google
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setEditingSEO(null); }}>
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle page
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingSEO ? "Modifier" : "Ajouter"} une page
                </DialogTitle>
                <DialogDescription>
                  Configurez le SEO pour optimiser votre visibilité sur Google
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Chemin de la page *</Label>
                  <Input
                    value={formData.page_path}
                    onChange={(e) => setFormData({ ...formData, page_path: e.target.value })}
                    placeholder="/exemple ou /blog/article"
                    required
                    disabled={!!editingSEO}
                  />
                </div>

                <div>
                  <Label>Titre pour Google (50-60 caractères recommandés)</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    maxLength={60}
                    placeholder="Agence Web à Paris - Création de sites internet"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.title.length}/60 • C'est ce qui s'affiche dans les résultats Google
                  </p>
                </div>

                <div>
                  <Label>Description pour Google (120-160 caractères recommandés)</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    maxLength={160}
                    rows={3}
                    placeholder="Agence digitale spécialisée dans la création de sites web sur-mesure. Accompagnement complet de votre projet digital."
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.description.length}/160 • Texte affiché sous le titre dans Google
                  </p>
                </div>

                <div>
                  <Label>Mots-clés (séparés par des virgules)</Label>
                  <Input
                    value={formData.keywords}
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                    placeholder="agence web, création site internet, développement web"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Les termes sur lesquels vous voulez être trouvé
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit">
                    {editingSEO ? "Mettre à jour" : "Créer"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Conseil :</strong> Commencez par configurer les pages principales ci-dessous.
          Un bon titre et une bonne description aident Google à comprendre votre contenu et attirent plus de visiteurs.
        </AlertDescription>
      </Alert>

      <SitemapGenerator />

      <Card>
        <CardHeader>
          <CardTitle>Pages principales</CardTitle>
          <CardDescription>Configurez d'abord ces pages importantes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {commonPages.map((page) => {
              const hasSEO = seoPages?.find(s => s.page_path === page.path);
              const score = hasSEO ? calculateScore(hasSEO) : 0;
              
              return (
                <div key={page.path} className="border rounded-lg p-4 hover:border-primary transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold">{page.label}</p>
                      <p className="text-xs text-muted-foreground">{page.path}</p>
                    </div>
                    {hasSEO && (
                      <Badge variant={score >= 80 ? "default" : score >= 40 ? "secondary" : "outline"}>
                        {score}%
                      </Badge>
                    )}
                  </div>
                  {hasSEO ? (
                    <Button variant="outline" size="sm" className="w-full" onClick={() => handleEdit(hasSEO)}>
                      <Pencil className="w-3 h-3 mr-2" />
                      Modifier
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setFormData({ ...formData, page_path: page.path });
                        setIsDialogOpen(true);
                      }}
                    >
                      <Plus className="w-3 h-3 mr-2" />
                      Configurer
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Toutes les pages configurées</CardTitle>
          <CardDescription>Vue d'ensemble de vos configurations SEO</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Chargement...</p>
          ) : seoPages && seoPages.length > 0 ? (
            <div className="space-y-3">
              {seoPages.map((seo) => {
                const score = calculateScore(seo);
                return (
                  <div key={seo.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {seo.page_path}
                          </code>
                          <Badge variant={score >= 80 ? "default" : score >= 40 ? "secondary" : "outline"}>
                            {score}%
                          </Badge>
                        </div>
                        {seo.title && (
                          <p className="text-sm font-medium mb-1">{seo.title}</p>
                        )}
                        {seo.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2">{seo.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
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
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Aucune page configurée. Commencez par les pages principales ci-dessus.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};