import { useState, useMemo } from "react";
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
import { Pencil, Trash2, Plus, Eye, Edit } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import DOMPurify from "dompurify";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

const AdminBlog = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    excerpt: "",
    featured_image: "",
    category: "",
    tags: "",
    status: "draft",
    seo_title: "",
    seo_description: "",
    seo_keywords: "",
  });

  const quillModules = useMemo(() => ({
    toolbar: [
      [{ 'header': [2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link'],
      [{ 'align': [] }],
      ['clean']
    ],
  }), []);

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'link',
    'align'
  ];

  const { data: posts, isLoading } = useQuery({
    queryKey: ["admin-blog"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("blog_posts").insert([{
        ...data,
        author_id: user!.id,
        tags: data.tags ? JSON.parse(`[${data.tags}]`) : [],
        published_at: data.status === 'published' ? new Date().toISOString() : null,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blog"] });
      toast.success("Article créé");
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const { error } = await supabase
        .from("blog_posts")
        .update({
          ...data,
          tags: data.tags ? JSON.parse(`[${data.tags}]`) : [],
          published_at: data.status === 'published' && !editingPost.published_at ? new Date().toISOString() : editingPost.published_at,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blog"] });
      toast.success("Article mis à jour");
      setIsDialogOpen(false);
      setEditingPost(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-blog"] });
      toast.success("Article supprimé");
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      featured_image: "",
      category: "",
      tags: "",
      status: "draft",
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
    });
  };

  const handleEdit = (post: any) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt || "",
      featured_image: post.featured_image || "",
      category: post.category || "",
      tags: Array.isArray(post.tags) ? post.tags.map((t: string) => `"${t}"`).join(", ") : "",
      status: post.status,
      seo_title: post.seo_title || "",
      seo_description: post.seo_description || "",
      seo_keywords: post.seo_keywords || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPost) {
      updateMutation.mutate({ id: editingPost.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Blog</CardTitle>
            <CardDescription>Gérez les articles de votre blog</CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setEditingPost(null); }}>
                <Plus className="w-4 h-4 mr-2" />
                Nouvel Article
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto w-[95vw] sm:w-full">
            <DialogHeader>
              <DialogTitle>{editingPost ? "Modifier l'article" : "Nouvel article"}</DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="edit" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="edit" className="flex items-center gap-2">
                  <Edit className="h-4 w-4" />
                  Édition
                </TabsTrigger>
                <TabsTrigger value="preview" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Aperçu
                </TabsTrigger>
              </TabsList>

              <TabsContent value="edit">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Titre *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Slug *</Label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label>Extrait</Label>
                <Textarea
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  rows={2}
                />
              </div>

              <div>
                <Label>Contenu *</Label>
                <div className="border rounded-md">
                  <ReactQuill
                    theme="snow"
                    value={formData.content}
                    onChange={(content) => setFormData({ ...formData, content })}
                    modules={quillModules}
                    formats={quillFormats}
                    className="bg-background"
                    style={{ minHeight: '300px' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Image (URL)</Label>
                  <Input
                    value={formData.featured_image}
                    onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Catégorie</Label>
                  <Input
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Tags (séparés par des virgules)</Label>
                <Input
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder='"SEO", "Marketing", "Web"'
                />
              </div>

              <div>
                <Label>Statut *</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Brouillon</SelectItem>
                    <SelectItem value="published">Publié</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* SEO Fields */}
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">SEO</h3>
                <div className="space-y-3">
                  <div>
                    <Label>Titre SEO</Label>
                    <Input
                      value={formData.seo_title}
                      onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Description SEO</Label>
                    <Textarea
                      value={formData.seo_description}
                      onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Mots-clés SEO</Label>
                    <Input
                      value={formData.seo_keywords}
                      onChange={(e) => setFormData({ ...formData, seo_keywords: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit">
                  {editingPost ? "Mettre à jour" : "Créer"}
                </Button>
              </div>
            </form>
              </TabsContent>

              <TabsContent value="preview" className="space-y-6 p-6 bg-background/50 rounded-lg">
                {/* Featured Image Preview */}
                {formData.featured_image && (
                  <div className="rounded-xl overflow-hidden shadow-2xl">
                    <img 
                      src={formData.featured_image} 
                      alt={formData.title}
                      className="w-full h-[400px] object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="400"%3E%3Crect fill="%23ccc" width="800" height="400"/%3E%3Ctext fill="%23666" font-family="sans-serif" font-size="24" x="50%25" y="50%25" text-anchor="middle"%3EImage non disponible%3C/text%3E%3C/svg%3E';
                      }}
                    />
                  </div>
                )}

                {/* Title H1 */}
                {formData.title && (
                  <h1 className="text-4xl font-bold text-foreground mt-8 mb-4">
                    {formData.title}
                  </h1>
                )}

                {/* Excerpt */}
                {formData.excerpt && (
                  <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                    {formData.excerpt}
                  </p>
                )}

                {/* Content Preview */}
                {formData.content ? (
                  <div 
                    className="article-content prose prose-lg max-w-none"
                    dangerouslySetInnerHTML={{ 
                      __html: DOMPurify.sanitize(formData.content) 
                    }}
                  />
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p>Commencez à écrire votre contenu dans l'onglet Édition</p>
                  </div>
                )}
                
                {/* SEO & Tags Section */}
                <div className="space-y-4 pt-6 border-t-2 border-border/30">
                  {/* SEO Preview */}
                  {(formData.seo_title || formData.seo_description) && (
                    <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-3">
                        <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <h4 className="font-semibold text-sm text-foreground">SEO</h4>
                      </div>
                      <div className="space-y-2 text-xs">
                        {formData.seo_title && (
                          <div>
                            <span className="font-semibold text-primary">Titre:</span>
                            <span className="text-muted-foreground ml-2">{formData.seo_title}</span>
                          </div>
                        )}
                        {formData.seo_description && (
                          <div>
                            <span className="font-semibold text-primary">Description:</span>
                            <span className="text-muted-foreground ml-2">{formData.seo_description}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tags Preview */}
                  {formData.tags && (
                    <div className="flex flex-wrap gap-2">
                      {formData.tags.split(',').map((tag, idx) => {
                        const cleanTag = tag.trim().replace(/^["']|["']$/g, '');
                        return (
                          <span
                            key={idx}
                            className="px-3 py-1.5 bg-primary/10 text-primary rounded-md text-xs font-semibold border border-primary/20"
                          >
                            #{cleanTag}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Fermer
                  </Button>
                  <Button 
                    type="button" 
                    onClick={handleSubmit}
                    className="bg-gradient-to-r from-primary to-primary/80"
                  >
                    {editingPost ? "Mettre à jour" : "Créer"}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
        </div>
      </CardHeader>
      <CardContent>
          {isLoading ? (
            <p>Chargement...</p>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[200px]">Titre</TableHead>
                    <TableHead className="min-w-[120px]">Catégorie</TableHead>
                    <TableHead className="min-w-[100px]">Statut</TableHead>
                    <TableHead className="min-w-[80px]">Vues</TableHead>
                    <TableHead className="min-w-[100px]">Date</TableHead>
                    <TableHead className="min-w-[120px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts?.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium">{post.title}</TableCell>
                      <TableCell className="text-sm">{post.category || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                          {post.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{post.views_count || 0}</TableCell>
                      <TableCell className="text-sm">{new Date(post.created_at).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 sm:gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(post)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => {
                            setPostToDelete(post);
                            setDeleteDialogOpen(true);
                          }}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => {
          if (postToDelete) {
            deleteMutation.mutate(postToDelete.id);
            setDeleteDialogOpen(false);
            setPostToDelete(null);
          }
        }}
        title="Supprimer l'article"
        itemName={postToDelete?.title}
      />
    </Card>
  );
};

export default AdminBlog;
