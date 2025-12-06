import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, ExternalLink, Globe, Key, GripVertical, Sparkles, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { TechnologyBadges, TechnologySelector } from "./TechnologyBadges";
import { ImageUploadZone } from "./ImageUploadZone";
import { FirecrawlService } from "@/utils/FirecrawlService";
import { ProjectTemplateDialog } from "./ProjectTemplateDialog";
import { ProjectReviewDialog } from "./ProjectReviewDialog";
import { ProjectTemplate } from "@/data/projectTemplates";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  short_description: string | null;
  client_name: string | null;
  featured_image: string;
  category: string;
  status: string;
  featured: boolean;
  project_url: string | null;
  technologies: any;
  gallery_images: any;
  created_at: string;
}

const AdminProjects = () => {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isScrapingOpen, setIsScrapingOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [firecrawlApiKey, setFirecrawlApiKey] = useState(FirecrawlService.getApiKey() || "");
  const [scrapingUrl, setScrapingUrl] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [currentReview, setCurrentReview] = useState<any>(null);
  const [reviewingProject, setReviewingProject] = useState<Project | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    short_description: "",
    client_name: "",
    featured_image: "",
    category: "web-application",
    status: "completed",
    featured: false,
    project_url: "",
    github_url: "",
    technologies: [] as string[],
    gallery_images: [] as string[],
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("order_index", { ascending: true })
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as Project[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("projects").insert([data]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      toast.success("Projet créé avec succès");
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const { error } = await supabase
        .from("projects")
        .update(data)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      toast.success("Projet mis à jour avec succès");
      setIsDialogOpen(false);
      setEditingProject(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      toast.success("Projet supprimé avec succès");
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (updates: { id: string; order_index: number }[]) => {
      const promises = updates.map(({ id, order_index }) =>
        supabase.from("projects").update({ order_index }).eq("id", id)
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
      toast.success("Ordre mis à jour");
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      slug: "",
      description: "",
      short_description: "",
      client_name: "",
      featured_image: "",
      category: "web-application",
      status: "completed",
      featured: false,
      project_url: "",
      github_url: "",
      technologies: [],
      gallery_images: [],
    });
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      slug: project.slug,
      description: project.description,
      short_description: project.short_description || "",
      client_name: project.client_name || "",
      featured_image: project.featured_image,
      category: project.category,
      status: project.status,
      featured: project.featured,
      project_url: project.project_url || "",
      github_url: "",
      technologies: Array.isArray(project.technologies) ? project.technologies : [],
      gallery_images: Array.isArray(project.gallery_images) ? project.gallery_images : [],
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (project: Project) => {
    setProjectToDelete(project);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (projectToDelete) {
      deleteMutation.mutate(projectToDelete.id);
      setDeleteDialogOpen(false);
      setProjectToDelete(null);
    }
  };

  const handleAddTechnology = (tech: string) => {
    if (!formData.technologies.includes(tech)) {
      setFormData({ ...formData, technologies: [...formData.technologies, tech] });
    }
  };

  const handleRemoveTechnology = (tech: string) => {
    setFormData({
      ...formData,
      technologies: formData.technologies.filter(t => t !== tech)
    });
  };

  const handleSaveFirecrawlKey = () => {
    if (firecrawlApiKey.trim()) {
      FirecrawlService.saveApiKey(firecrawlApiKey.trim());
      toast.success("Clé API Firecrawl sauvegardée");
    }
  };

  const handleScrapeWebsite = async () => {
    if (!scrapingUrl.trim()) {
      toast.error("Veuillez entrer une URL");
      return;
    }

    setIsScraping(true);
    try {
      const result = await FirecrawlService.scrapeWebsite(scrapingUrl);
      
      if (result.success && result.data) {
        // Extraire les données et pré-remplir le formulaire
        const data = result.data;
        setFormData({
          ...formData,
          title: formData.title || data.title || "",
          description: formData.description || data.markdown?.slice(0, 1000) || "",
          short_description: formData.short_description || data.description || "",
          project_url: scrapingUrl,
        });
        toast.success("Site scrapé avec succès !");
        setIsScrapingOpen(false);
      } else {
        toast.error(result.error || "Erreur lors du scraping");
      }
    } catch (error) {
      toast.error("Erreur lors du scraping");
    } finally {
      setIsScraping(false);
    }
  };

  const handleSelectTemplate = (template: ProjectTemplate) => {
    setFormData({
      ...formData,
      title: template.name,
      slug: template.id,
      description: template.description,
      short_description: template.description,
      category: template.category,
      technologies: template.technologies,
    });
    setIsDialogOpen(true);
    toast.success(`Template "${template.name}" appliqué`);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && projects) {
      const oldIndex = projects.findIndex((p) => p.id === active.id);
      const newIndex = projects.findIndex((p) => p.id === over.id);

      const reorderedProjects = arrayMove(projects, oldIndex, newIndex);
      
      // Mettre à jour les order_index
      const updates = reorderedProjects.map((project, index) => ({
        id: project.id,
        order_index: index
      }));

      reorderMutation.mutate(updates);
    }
  };

  const handleGenerateWithAI = async () => {
    if (!aiPrompt.trim()) {
      toast.error("Veuillez entrer une description du projet");
      return;
    }

    // Vérifier qu'une URL est présente
    const urlMatch = aiPrompt.match(/https?:\/\/[^\s]+/);
    if (!urlMatch) {
      toast.error("⚠️ URL requise\nVeuillez inclure l'URL du site web dans votre description pour une analyse automatique");
      return;
    }

    setIsGenerating(true);
    const loadingToast = toast.loading("Génération en cours...\n🔍 Analyse du site web\n✨ Création du contenu\n🎨 Génération de l'image");
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-project', {
        body: { prompt: aiPrompt }
      });

      if (error) throw error;

      if (data?.projectData) {
        const generated = data.projectData;
        setFormData({
          ...formData,
          title: generated.title || "",
          slug: generated.slug || "",
          short_description: generated.short_description || "",
          description: generated.description || "",
          category: generated.category || "web-application",
          technologies: generated.technologies || [],
          project_url: generated.project_url || "",
          client_name: generated.client_name || "",
          featured_image: generated.featured_image || "",
        });
        toast.dismiss(loadingToast);
        toast.success("✨ Projet généré avec succès !\n🔗 URL extraite\n📝 Contenu structuré\n🎨 Image générée");
        setAiPrompt("");
      } else {
        toast.dismiss(loadingToast);
        toast.error("Erreur lors de la génération");
      }
    } catch (error: any) {
      console.error('Error generating project:', error);
      toast.dismiss(loadingToast);
      
      if (error.message?.includes('429')) {
        toast.error("Limite de requêtes atteinte. Réessayez dans quelques instants.");
      } else if (error.message?.includes('402')) {
        toast.error("Crédits insuffisants. Ajoutez des crédits dans Settings → Workspace → Usage.");
      } else {
        toast.error(error.message || "Erreur lors de la génération");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReviewProject = async (project: Project) => {
    setReviewingProject(project);
    const loadingToast = toast.loading("🔍 Analyse IA en cours...");
    
    try {
      const { data, error } = await supabase.functions.invoke('review-project', {
        body: { project }
      });

      if (error) throw error;

      if (data?.review) {
        setCurrentReview(data.review);
        setIsReviewDialogOpen(true);
        toast.dismiss(loadingToast);
        toast.success("✨ Analyse terminée !");
      } else {
        toast.dismiss(loadingToast);
        toast.error("Erreur lors de l'analyse");
      }
    } catch (error: any) {
      console.error('Error reviewing project:', error);
      toast.dismiss(loadingToast);
      
      if (error.message?.includes('429')) {
        toast.error("Limite de requêtes atteinte. Réessayez dans quelques instants.");
      } else if (error.message?.includes('402')) {
        toast.error("Crédits insuffisants. Ajoutez des crédits dans Settings → Workspace → Usage.");
      } else {
        toast.error(error.message || "Erreur lors de l'analyse");
      }
    }
  };

  const handleApplyReviewImprovements = (improvements: {
    description?: string;
    short_description?: string;
    technologies?: string[];
  }) => {
    if (!reviewingProject) return;

    const updatedData: any = {};
    
    if (improvements.description) {
      updatedData.description = improvements.description;
    }
    if (improvements.short_description) {
      updatedData.short_description = improvements.short_description;
    }
    if (improvements.technologies) {
      const currentTechs = Array.isArray(reviewingProject.technologies) ? reviewingProject.technologies : [];
      const newTechs = improvements.technologies.filter(t => !currentTechs.includes(t));
      updatedData.technologies = [...currentTechs, ...newTechs];
    }

    if (Object.keys(updatedData).length > 0) {
      updateMutation.mutate({ 
        id: reviewingProject.id, 
        data: updatedData 
      });
      toast.success("Améliorations appliquées avec succès !");
    }
  };

  const stats = {
    total: projects?.length || 0,
    featured: projects?.filter(p => p.featured).length || 0,
    completed: projects?.filter(p => p.status === 'completed').length || 0,
  };

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Projets</p>
                <h3 className="text-2xl font-bold text-foreground mt-2">{stats.total}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Projets Vedettes</p>
                <h3 className="text-2xl font-bold text-amber-600 mt-2">{stats.featured}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Complétés</p>
                <h3 className="text-2xl font-bold text-green-600 mt-2">{stats.completed}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="border-border">
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Gestion des Projets</CardTitle>
              <CardDescription>Interface simplifiée avec badges et scraping</CardDescription>
            </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsTemplateDialogOpen(true)}>
              <Sparkles className="w-4 h-4 mr-2" />
              Templates
            </Button>
            
            <Dialog open={isScrapingOpen} onOpenChange={setIsScrapingOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Globe className="w-4 h-4 mr-2" />
                  Scraper un Site
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Scraper un Site Web</DialogTitle>
                  <DialogDescription>
                    Utilisez Firecrawl pour extraire les informations d'un site
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Clé API Firecrawl</Label>
                    <div className="flex gap-2">
                      <Input
                        type="password"
                        value={firecrawlApiKey}
                        onChange={(e) => setFirecrawlApiKey(e.target.value)}
                        placeholder="fc-..."
                      />
                      <Button onClick={handleSaveFirecrawlKey} variant="secondary">
                        <Key className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Obtenez votre clé sur{" "}
                      <a href="https://firecrawl.dev" target="_blank" rel="noopener" className="text-primary hover:underline">
                        firecrawl.dev
                      </a>
                    </p>
                  </div>
                  <div>
                    <Label>URL du Site</Label>
                    <Input
                      value={scrapingUrl}
                      onChange={(e) => setScrapingUrl(e.target.value)}
                      placeholder="https://exemple.com"
                    />
                  </div>
                  <Button 
                    onClick={handleScrapeWebsite} 
                    disabled={isScraping || !firecrawlApiKey}
                    className="w-full"
                  >
                    {isScraping ? "Scraping en cours..." : "Scraper le Site"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { resetForm(); setEditingProject(null); }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nouveau Projet
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingProject ? "Modifier le projet" : "Nouveau projet"}</DialogTitle>
                  <DialogDescription>
                    Interface simplifiée avec badges et gestion d'images
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-4 rounded-lg border border-primary/20">
                    <Label className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4" />
                      Générer avec l'IA Avancée
                    </Label>
                    <p className="text-xs text-muted-foreground mb-3">
                      🔍 Recherche web automatique • 📝 Contenu structuré • 🎨 Image générée • 🔗 URL extraite
                    </p>
                    <div className="flex gap-2">
                      <Textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Ex: Projet pour Sweet Home Company https://sweethomecompany.fr - site de réservation WordPress avec WooCommerce"
                        rows={3}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        onClick={handleGenerateWithAI}
                        disabled={isGenerating || !aiPrompt.trim()}
                        className="whitespace-nowrap"
                      >
                        {isGenerating ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin">⚡</span>
                            Génération...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4" />
                            Générer
                          </span>
                        )}
                      </Button>
                    </div>
                    {aiPrompt && !aiPrompt.match(/https?:\/\/[^\s]+/) && (
                      <p className="text-sm text-yellow-600 dark:text-yellow-500 flex items-center gap-2 mt-2">
                        <Lightbulb className="h-4 w-4" />
                        <span className="font-medium">URL requise:</span> Incluez l'URL du site pour l'analyse automatique
                      </p>
                    )}
                    {!aiPrompt && (
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 Incluez l'URL du site pour une analyse automatique (ex: https://example.com)
                      </p>
                    )}
                  </div>

                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="basic">Informations</TabsTrigger>
                      <TabsTrigger value="tech">Technologies</TabsTrigger>
                      <TabsTrigger value="media">Images</TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Titre *</Label>
                          <Input
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                          />
                        </div>
                        <div>
                          <Label>Slug (URL) *</Label>
                          <Input
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                            placeholder="mon-projet"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Description courte</Label>
                        <Input
                          value={formData.short_description}
                          onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                          placeholder="Brève description du projet"
                        />
                      </div>

                      <div>
                        <Label>Description complète *</Label>
                        <Textarea
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          rows={6}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Client</Label>
                          <Input
                            value={formData.client_name}
                            onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>URL du projet</Label>
                          <Input
                            value={formData.project_url}
                            onChange={(e) => setFormData({ ...formData, project_url: e.target.value })}
                            placeholder="https://exemple.com"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label>Catégorie *</Label>
                          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="web-application">Application Web</SelectItem>
                              <SelectItem value="website">Site Vitrine</SelectItem>
                              <SelectItem value="e-commerce">E-commerce</SelectItem>
                              <SelectItem value="mobile">Application Mobile</SelectItem>
                              <SelectItem value="ai">Intelligence Artificielle</SelectItem>
                              <SelectItem value="other">Autre</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Statut *</Label>
                          <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="completed">Terminé</SelectItem>
                              <SelectItem value="in-progress">En cours</SelectItem>
                              <SelectItem value="maintenance">Maintenance</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center gap-2 pt-8">
                          <input
                            type="checkbox"
                            id="featured"
                            checked={formData.featured}
                            onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                            className="rounded"
                          />
                          <Label htmlFor="featured">Projet vedette</Label>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="tech" className="space-y-4 mt-4">
                      <TechnologySelector onSelect={handleAddTechnology} />
                      
                      <div>
                        <Label>Technologies sélectionnées</Label>
                        {formData.technologies.length > 0 ? (
                          <div className="mt-2">
                            <TechnologyBadges
                              technologies={formData.technologies}
                              onRemove={handleRemoveTechnology}
                              editable
                            />
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground mt-2">
                            Aucune technologie sélectionnée
                          </p>
                        )}
                      </div>

                      <div>
                        <Label>Ajouter une technologie personnalisée</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Nom de la technologie"
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                const input = e.target as HTMLInputElement;
                                if (input.value.trim()) {
                                  handleAddTechnology(input.value.trim());
                                  input.value = "";
                                }
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={(e) => {
                              const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                              if (input.value.trim()) {
                                handleAddTechnology(input.value.trim());
                                input.value = "";
                              }
                            }}
                          >
                            Ajouter
                          </Button>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="media" className="space-y-4 mt-4">
                      <div>
                        <Label>Image principale *</Label>
                        <Input
                          value={formData.featured_image}
                          onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                          placeholder="/src/assets/project.jpg ou https://..."
                          required
                        />
                      </div>

                      <ImageUploadZone
                        value={formData.gallery_images}
                        onChange={(images) => setFormData({ ...formData, gallery_images: images })}
                        label="Galerie d'images"
                        maxImages={10}
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit">
                      {editingProject ? "Mettre à jour" : "Créer"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p>Chargement...</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Technologies</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <SortableContext
                  items={projects?.map(p => p.id) || []}
                  strategy={verticalListSortingStrategy}
                >
                  {projects?.map((project) => (
                    <SortableRow
                      key={project.id}
                      project={project}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onReview={handleReviewProject}
                    />
                  ))}
                </SortableContext>
              </TableBody>
            </Table>
          </DndContext>
        )}
      </CardContent>
      
      <ProjectTemplateDialog
        open={isTemplateDialogOpen}
        onOpenChange={setIsTemplateDialogOpen}
        onSelectTemplate={handleSelectTemplate}
      />
      
      <ProjectReviewDialog
        open={isReviewDialogOpen}
        onOpenChange={setIsReviewDialogOpen}
        review={currentReview}
        onApplyImprovements={handleApplyReviewImprovements}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Supprimer le projet"
        itemName={projectToDelete?.title}
      />
      </Card>
    </>
  );
};

const SortableRow = ({ project, onEdit, onDelete, onReview }: { 
  project: Project; 
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onReview: (project: Project) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow ref={setNodeRef} style={style}>
      <TableCell>
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>
      </TableCell>
      <TableCell className="font-medium">{project.title}</TableCell>
      <TableCell>{project.client_name || "-"}</TableCell>
      <TableCell>
        <Badge variant="outline">{project.category}</Badge>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1 max-w-xs">
          {Array.isArray(project.technologies) && project.technologies.length > 0 ? (
            <TechnologyBadges technologies={project.technologies.slice(0, 3)} />
          ) : (
            <span className="text-xs text-muted-foreground">-</span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <Badge>{project.status}</Badge>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Link to={`/projet/${project.slug}`} target="_blank">
            <Button variant="ghost" size="sm" title="Voir le projet">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onReview(project)}
            title="Révision IA"
            className="text-primary hover:text-primary"
          >
            <Sparkles className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(project)} title="Modifier">
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(project)} title="Supprimer">
            <Trash2 className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default AdminProjects;
