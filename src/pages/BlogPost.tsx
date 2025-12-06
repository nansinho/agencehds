import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Calendar, Eye, Tag, User, Clock, Share2, BookOpen, ChevronRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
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
      
      if (data) {
        const viewKey = `blog-view-${data.id}`;
        const lastView = sessionStorage.getItem(viewKey);
        const now = Date.now();
        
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

  const readingTime = useMemo(() => {
    if (!post?.content) return 0;
    const text = post.content.replace(/<[^>]*>/g, '');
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
        <div className="container mx-auto px-4 py-32">
          <div className="animate-pulse space-y-8 max-w-4xl mx-auto">
            <div className="h-8 bg-secondary rounded w-1/3" />
            <div className="h-[400px] bg-secondary rounded-3xl" />
            <div className="space-y-4">
              <div className="h-4 bg-secondary rounded w-full" />
              <div className="h-4 bg-secondary rounded w-2/3" />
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
        <div className="container mx-auto px-4 py-32 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
            <BookOpen className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">Article non trouvé</h1>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">L'article que vous recherchez n'existe pas.</p>
          <Button asChild size="lg">
            <Link to="/blog">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour au blog
            </Link>
          </Button>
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

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-background" />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl"
        />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            {/* Breadcrumb */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-sm text-muted-foreground mb-8"
            >
              <Link to="/" className="hover:text-primary transition-colors">Accueil</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/blog" className="hover:text-primary transition-colors">Blog</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-foreground">{post.title.slice(0, 30)}...</span>
            </motion.div>

            {/* Back button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Link to="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-8">
                <ArrowLeft className="w-4 h-4" />
                Retour au blog
              </Link>
            </motion.div>

            {/* Category badge */}
            {post.category && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-6"
              >
                <Badge variant="default" className="bg-primary/10 text-primary border-primary/30 px-4 py-2 text-sm font-medium">
                  <Tag className="w-3 h-3 mr-2" />
                  {post.category}
                </Badge>
              </motion.div>
            )}

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground mb-6 leading-tight"
            >
              {post.title}
            </motion.h1>

            {/* Excerpt */}
            {post.excerpt && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-muted-foreground mb-8 leading-relaxed"
              >
                {post.excerpt}
              </motion.p>
            )}

            {/* Meta info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center gap-6 pb-8 border-b border-border"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-5 h-5 text-primary" />
                <span>
                  {new Date(post.published_at || post.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-5 h-5 text-primary" />
                <span>{readingTime} min de lecture</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Eye className="w-5 h-5 text-primary" />
                <span>{post.views_count || 0} vues</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Image */}
      {post.featured_image && (
        <section className="pb-12">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="max-w-5xl mx-auto"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-border">
                <img 
                  src={post.featured_image} 
                  alt={post.title}
                  className="w-full h-[400px] md:h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Content */}
      <article className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Table of Contents */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mb-12"
            >
              <TableOfContents content={post.content} />
            </motion.div>

            {/* Article Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="article-content"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }}
            />

            {/* Tags */}
            {tags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mt-12 pt-8 border-t border-border"
              >
                <h3 className="text-lg font-semibold text-foreground mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag: string, idx: number) => (
                    <Badge key={idx} variant="secondary" className="px-4 py-2">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Share */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-8 flex items-center gap-4"
            >
              <span className="text-muted-foreground">Partager :</span>
              <Button variant="outline" size="sm" onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Lien copié !");
              }}>
                <Share2 className="w-4 h-4 mr-2" />
                Copier le lien
              </Button>
            </motion.div>
          </div>
        </div>
      </article>

      {/* Related Posts */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="py-24 bg-secondary/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
                À Lire Aussi
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                Articles <span className="text-gradient">Similaires</span>
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {relatedPosts.map((relatedPost, index) => (
                <motion.div
                  key={relatedPost.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/blog/${relatedPost.slug}`}>
                    <Card className="bg-card border-border overflow-hidden h-full hover:border-primary/50 transition-all duration-300 group">
                      {relatedPost.featured_image && (
                        <div className="relative h-48 overflow-hidden">
                          <img 
                            src={relatedPost.featured_image} 
                            alt={relatedPost.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                        </div>
                      )}
                      <CardContent className="p-6">
                        {relatedPost.category && (
                          <Badge variant="secondary" className="mb-3 text-xs">
                            {relatedPost.category}
                          </Badge>
                        )}
                        <h3 className="font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {relatedPost.title}
                        </h3>
                        {relatedPost.excerpt && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{relatedPost.excerpt}</p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Comments Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-foreground">
                Commentaires ({comments?.length || 0})
              </h2>
            </motion.div>

            {/* Comment Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="bg-card border-border mb-12">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold text-foreground mb-6">
                    Laisser un commentaire
                  </h3>
                  <form onSubmit={handleSubmitComment} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="author_name" className="text-foreground">Nom *</Label>
                        <Input
                          id="author_name"
                          className="mt-2 bg-secondary border-border"
                          value={commentData.author_name}
                          onChange={(e) => setCommentData({ ...commentData, author_name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="author_email" className="text-foreground">Email *</Label>
                        <Input
                          id="author_email"
                          type="email"
                          className="mt-2 bg-secondary border-border"
                          value={commentData.author_email}
                          onChange={(e) => setCommentData({ ...commentData, author_email: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="content" className="text-foreground">Commentaire *</Label>
                      <Textarea
                        id="content"
                        rows={5}
                        className="mt-2 bg-secondary border-border"
                        value={commentData.content}
                        onChange={(e) => setCommentData({ ...commentData, content: e.target.value })}
                        required
                      />
                    </div>
                    <Button type="submit" size="lg" disabled={createCommentMutation.isPending}>
                      {createCommentMutation.isPending ? "Envoi..." : "Envoyer le commentaire"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            {/* Comments List */}
            <div className="space-y-6">
              {comments && comments.length > 0 ? (
                comments.map((comment, index) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-card border-border">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <User className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="font-semibold text-foreground">{comment.author_name}</span>
                              <span className="text-sm text-muted-foreground">
                                {new Date(comment.created_at).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </span>
                            </div>
                            <p className="text-muted-foreground leading-relaxed">{comment.content}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card className="bg-card border-border">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">
                      Aucun commentaire pour le moment. Soyez le premier à commenter !
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BlogPost;
