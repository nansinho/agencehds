import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { Calendar, Search, Tag, Eye, BookOpen, Filter } from "lucide-react";
import { motion } from "framer-motion";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string | null;
  published_at: string;
  category: string | null;
  tags: any;
  views_count: number;
  author_id: string | null;
}

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [searchQuery, selectedCategory, posts]);

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false });

      if (error) throw error;

      if (data) {
        setPosts(data);
        
        // Extract unique categories
        const uniqueCategories = Array.from(
          new Set(data.map((p) => p.category).filter(Boolean))
        ) as string[];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterPosts = () => {
    let filtered = [...posts];

    if (searchQuery) {
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter((post) => post.category === selectedCategory);
    }

    setFilteredPosts(filtered);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-navy-dark">
      <UniversalSEO 
        title="Blog Développement Web & IA | Agence HDS"
        description="Articles sur le développement web, WordPress, React, intelligence artificielle, SEO et les dernières tendances du digital."
      />
      <StructuredData type="organization" />
      <Header />
      <Breadcrumb />
      
      <PageHero
        title={{ white: "Blog &", gradient: "Actualités" }}
        subtitle="Découvrez nos derniers articles, tutoriels et conseils sur le développement web"
        icon={<BookOpen className="w-16 h-16 text-primary" />}
      />
      
      <main className="py-20">
        <div className="container mx-auto px-4">
          {/* Search and Filters */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-navy-medium border-navy-light mb-12">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      placeholder="Rechercher un article..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-11 bg-navy-dark border-navy-light text-white placeholder:text-gray-500 h-12"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-gray-400" />
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        variant={selectedCategory === null ? "default" : "outline"}
                        onClick={() => setSelectedCategory(null)}
                        size="sm"
                        className={selectedCategory === null ? "bg-primary text-white" : "border-navy-light text-gray-300 hover:bg-navy-light hover:text-white"}
                      >
                        Tous
                      </Button>
                      {categories.map((category) => (
                        <Button
                          key={category}
                          variant={selectedCategory === category ? "default" : "outline"}
                          onClick={() => setSelectedCategory(category)}
                          size="sm"
                          className={selectedCategory === category ? "bg-primary text-white" : "border-navy-light text-gray-300 hover:bg-navy-light hover:text-white"}
                        >
                          {category}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Blog Posts Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="bg-navy-medium border-navy-light animate-pulse">
                  <div className="aspect-video bg-navy-light rounded-t-lg" />
                  <CardHeader>
                    <div className="h-4 bg-navy-light rounded mb-2 w-20" />
                    <div className="h-6 bg-navy-light rounded mb-2" />
                    <div className="h-4 bg-navy-light rounded w-3/4" />
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-navy-medium border-navy-light">
                <CardContent className="p-20 text-center">
                  <BookOpen className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg mb-2">
                    Aucun article trouvé
                  </p>
                  <p className="text-gray-500 text-sm">
                    Essayez une autre recherche ou explorez toutes les catégories
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post, index) => (
                <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                  <Link to={`/blog/${post.slug}`}>
                    <motion.div
                      whileHover={{ y: -8 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="bg-navy-medium border-2 border-navy-light hover:border-primary/50 transition-all duration-300 h-full group overflow-hidden">
                        {post.featured_image && (
                          <div className="aspect-video overflow-hidden relative">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-navy-dark/50 z-10" />
                            <img
                              src={post.featured_image}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                          </div>
                        )}
                        <CardHeader className="space-y-3">
                          <div className="flex items-center gap-2">
                            {post.category && (
                              <Badge variant="secondary" className="text-xs bg-primary/20 text-primary border-primary/30">
                                {post.category}
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-xl text-white group-hover:text-primary transition-colors line-clamp-2">
                            {post.title}
                          </CardTitle>
                          <CardDescription className="line-clamp-2 text-gray-300">
                            {post.excerpt}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <Separator className="bg-navy-light" />
                          <div className="flex items-center justify-between text-sm text-gray-400">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(post.published_at)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Eye className="h-4 w-4" />
                              <span>{post.views_count || 0}</span>
                            </div>
                          </div>
                          {post.tags && Array.isArray(post.tags) && post.tags.length > 0 && (
                            <div className="flex gap-2 flex-wrap">
                              {post.tags.slice(0, 3).map((tag: string, idx: number) => (
                                <Badge key={idx} variant="outline" className="text-xs border-navy-light text-gray-400">
                                  <Tag className="h-2 w-2 mr-1" />
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Blog;
