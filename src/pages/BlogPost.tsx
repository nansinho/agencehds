import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Calendar, Eye, Tag, User, Clock } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import DOMPurify from "dompurify";

interface BlogComment {
  id: string;
  author_name: string;
  author_email: string;
  content: string;
  created_at: string;
  status: string;
}

const BlogPost = () => {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const [commentData, setCommentData] = useState({
    author_name: "",
    author_email: "",
    content: "",
  });

  const { data: post, isLoading } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      
      if (error) throw error;
      
      // Increment views count only once per session
      if (data) {
        const viewKey = `blog-view-${data.id}`;
        const lastView = sessionStorage.getItem(viewKey);
        const now = Date.now();
        
        // Only increment if not viewed in this session (or last view was more than 30 minutes ago)
        if (!lastView || (now - parseInt(lastView)) > 30 * 60 * 1000) {
          await supabase
            .from("blog_posts")
            .update({ views_count: (data.views_count || 0) + 1 })
            .eq("id", data.id);
          
          sessionStorage.setItem(viewKey, now.toString());
        }
      }
      
      return data;
    },
  });

  const { data: comments } = useQuery({
    queryKey: ["blog-comments", post?.id],
    enabled: !!post?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_comments")
        .select("*")
        .eq("post_id", post.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data as BlogComment[];
    },
  });

  const { data: relatedPosts } = useQuery({
    queryKey: ["related-posts", post?.category, post?.id],
    enabled: !!post?.category && !!post?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, title, slug, excerpt, featured_image, category, published_at")
        .eq("status", "published")
        .eq("category", post.category)
        .neq("id", post.id)
        .order("published_at", { ascending: false })
        .limit(3);
      
      if (error) throw error;
      return data;
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: async (newComment: typeof commentData) => {
      if (!post?.id) throw new Error("Post not found");
      
      const { error } = await supabase
        .from("blog_comments")
        .insert({
          post_id: post.id,
          author_name: newComment.author_name,
          author_email: newComment.author_email,
          content: newComment.content,
          status: "pending",
        });
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Commentaire envoyé ! Il sera visible après validation.");
      setCommentData({ author_name: "", author_email: "", content: "" });
      queryClient.invalidateQueries({ queryKey: ["blog-comments", post?.id] });
    },
    onError: () => {
      toast.error("Erreur lors de l'envoi du commentaire");
    },
  });

  // Calculate reading time (average 200 words per minute)
  const readingTime = useMemo(() => {
    if (!post?.content) return 0;
    const text = post.content.replace(/<[^>]*>/g, ''); // Remove HTML tags
    const wordCount = text.split(/\s+/).length;
    return Math.ceil(wordCount / 200);
  }, [post?.content]);

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentData.author_name || !commentData.author_email || !commentData.content) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    createCommentMutation.mutate(commentData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20">
          <div className="animate-pulse space-y-8 max-w-4xl mx-auto">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-96 bg-muted rounded" />
            <div className="space-y-4">
              <div className="h-4 bg-muted rounded w-full" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Article non trouvé</h1>
          <p className="text-muted-foreground mb-8">L'article que vous recherchez n'existe pas.</p>
          <Link to="/blog">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour au blog
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const tags = Array.isArray(post.tags) ? post.tags : [];

  return (
    <div className="min-h-screen bg-background">
      <ReadingProgress />
      <UniversalSEO 
        title={`${post.title} | Blog Agence HDS`}
        description={post.excerpt || post.seo_description || ''}
        image={post.featured_image || undefined}
        type="article"
        article={{
          publishedTime: post.published_at || undefined,
          author: 'Agence HDS',
          tags: tags.filter((t): t is string => typeof t === 'string')
        }}
      />
      <StructuredData 
        type="article" 
        data={{
          title: post.title,
          description: post.excerpt || '',
          image: post.featured_image || '',
          datePublished: post.published_at,
          dateModified: post.updated_at
        }}
      />
      <Header />
      <Breadcrumb />

      {/* Hero Section with Image Background */}
      {post.featured_image && (
        <div className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
          {/* Background Image with Overlay */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${post.featured_image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/80 to-background" />
          </div>

          {/* Hero Content */}
          <div className="relative h-full flex items-end">
            <div className="container mx-auto px-4 pb-12 max-w-4xl">
              <Link to="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6 block">
                <ArrowLeft className="w-4 h-4" />
                Retour au blog
              </Link>

              <div className="mb-4">
                {post.category && (
                  <Badge variant="default" className="mb-0">
                    <Tag className="w-3 h-3 mr-1" />
                    {post.category}
                  </Badge>
                )}
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-4xl md:text-6xl font-bold text-foreground mb-4 max-w-4xl drop-shadow-lg"
              >
                {post.title}
              </motion.h1>

              {post.excerpt && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-xl text-foreground/90 mb-6 max-w-3xl drop-shadow"
                >
                  {post.excerpt}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex flex-wrap items-center gap-4 text-sm text-foreground/80"
              >
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(post.published_at || post.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {readingTime} min de lecture
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {post.views_count || 0} vues
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      )}

      <article className="py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* If no featured image, show traditional header */}
          {!post.featured_image && (
            <>
              <Link to="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-8">
                <ArrowLeft className="w-4 h-4" />
                Retour au blog
              </Link>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <div className="mb-4">
                  {post.category && (
                    <Badge variant="default" className="mb-0">
                      <Tag className="w-3 h-3 mr-1" />
                      {post.category}
                    </Badge>
                  )}
                </div>

                <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                  {post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(post.published_at || post.created_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {readingTime} min de lecture
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {post.views_count || 0} vues
                  </div>
                </div>
              </motion.div>

              {post.excerpt && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="mb-8"
                >
                  <p className="text-xl text-muted-foreground leading-relaxed italic border-l-4 border-primary pl-6 py-2">
                    {post.excerpt}
                  </p>
                </motion.div>
              )}
            </>
          )}

          {/* Table of Contents */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <TableOfContents content={post.content} />
          </motion.div>

          {/* Featured Image in content */}
          {post.featured_image && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="mb-12"
            >
              <img 
                src={post.featured_image} 
                alt={post.title}
                className="w-full h-auto max-h-[400px] object-cover rounded-lg shadow-lg"
              />
            </motion.div>
          )}

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="article-content mb-12"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }}
            style={{
              '--tw-prose-body': 'hsl(var(--muted-foreground))',
              '--tw-prose-headings': 'hsl(var(--foreground))',
              '--tw-prose-links': 'hsl(var(--primary))',
              '--tw-prose-bold': 'hsl(var(--foreground))',
            } as React.CSSProperties}
          />

          {/* Tags */}
          {tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mb-12"
            >
              <div className="flex flex-wrap gap-2">
                {tags.map((tag: string, idx: number) => (
                  <Badge key={idx} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </motion.div>
          )}

          {/* Comments Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="border-t border-border pt-12"
          >
            <h2 className="text-2xl font-bold text-foreground mb-8">
              Commentaires ({comments?.length || 0})
            </h2>

            {/* Comment Form */}
            <Card className="mb-12">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Laisser un commentaire
                </h3>
                <form onSubmit={handleSubmitComment} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="author_name">Nom *</Label>
                      <Input
                        id="author_name"
                        value={commentData.author_name}
                        onChange={(e) => setCommentData({ ...commentData, author_name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="author_email">Email *</Label>
                      <Input
                        id="author_email"
                        type="email"
                        value={commentData.author_email}
                        onChange={(e) => setCommentData({ ...commentData, author_email: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="content">Commentaire *</Label>
                    <Textarea
                      id="content"
                      rows={4}
                      value={commentData.content}
                      onChange={(e) => setCommentData({ ...commentData, content: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" disabled={createCommentMutation.isPending}>
                    {createCommentMutation.isPending ? "Envoi..." : "Envoyer le commentaire"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Comments List */}
            <div className="space-y-6">
              {comments && comments.length > 0 ? (
                comments.map((comment) => (
                  <Card key={comment.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-foreground">
                              {comment.author_name}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {new Date(comment.created_at).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                          <p className="text-foreground leading-relaxed">
                            {comment.content}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Aucun commentaire pour le moment. Soyez le premier à commenter !
                </p>
              )}
            </div>
          </motion.div>

          {/* Related Posts */}
          {relatedPosts && relatedPosts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="border-t border-border pt-12 mt-12"
            >
              <h2 className="text-2xl font-bold text-foreground mb-8">
                Articles similaires
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((relatedPost) => (
                  <Link 
                    key={relatedPost.id} 
                    to={`/blog/${relatedPost.slug}`}
                    className="group"
                  >
                    <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow">
                      {relatedPost.featured_image && (
                        <div className="aspect-video overflow-hidden">
                          <img 
                            src={relatedPost.featured_image} 
                            alt={relatedPost.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <CardContent className="p-6">
                        {relatedPost.category && (
                          <Badge variant="secondary" className="mb-3">
                            {relatedPost.category}
                          </Badge>
                        )}
                        <h3 className="font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {relatedPost.title}
                        </h3>
                        {relatedPost.excerpt && (
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {relatedPost.excerpt}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogPost;
