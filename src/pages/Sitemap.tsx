import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Download, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

const Sitemap = () => {
  const [cityPages, setCityPages] = useState<any[]>([]);
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    fetchDynamicPages();
  }, []);

  const fetchDynamicPages = async () => {
    try {
      // Fetch published city pages
      const { data: cities } = await supabase
        .from('city_pages')
        .select('slug, nom')
        .eq('statut', 'published')
        .order('nom');
      
      // Fetch published blog posts
      const { data: posts } = await supabase
        .from('blog_posts')
        .select('slug, title')
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      // Fetch projects
      const { data: projectList } = await supabase
        .from('projects')
        .select('slug, title')
        .order('created_at', { ascending: false });

      if (cities) setCityPages(cities);
      if (posts) setBlogPosts(posts);
      if (projectList) setProjects(projectList);
    } catch (error) {
      console.error('Error fetching dynamic pages:', error);
    }
  };

  const staticPages = [
    { loc: '/', name: 'Accueil', priority: '1.0', changefreq: 'daily' },
    { loc: '/services', name: 'Services', priority: '0.9', changefreq: 'weekly' },
    { loc: '/tarifs', name: 'Tarifs', priority: '0.9', changefreq: 'weekly' },
    { loc: '/a-propos', name: 'À Propos', priority: '0.7', changefreq: 'monthly' },
    { loc: '/contact', name: 'Contact', priority: '0.8', changefreq: 'monthly' },
    { loc: '/commander', name: 'Commander', priority: '0.8', changefreq: 'weekly' },
    { loc: '/commander-heures', name: 'Commander Pack Heures', priority: '0.7', changefreq: 'weekly' },
    { loc: '/commander-maintenance', name: 'Commander Maintenance', priority: '0.7', changefreq: 'weekly' },
    { loc: '/projets', name: 'Portfolio', priority: '0.8', changefreq: 'weekly' },
    { loc: '/blog', name: 'Blog', priority: '0.8', changefreq: 'daily' },
    { loc: '/villes-couvertes', name: 'Villes Couvertes', priority: '0.7', changefreq: 'weekly' },
  ];

  const downloadXMLSitemap = () => {
    const baseUrl = window.location.origin;
    const today = new Date().toISOString().split('T')[0];

    const allPages = [
      ...staticPages.map(p => ({ loc: p.loc, priority: p.priority, changefreq: p.changefreq })),
      ...cityPages.map(c => ({ loc: `/ville/${c.slug}`, priority: '0.6', changefreq: 'weekly' })),
      ...blogPosts.map(p => ({ loc: `/blog/${p.slug}`, priority: '0.7', changefreq: 'monthly' })),
      ...projects.map(p => ({ loc: `/projets/${p.slug}`, priority: '0.6', changefreq: 'monthly' })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${allPages.map(page => `  <url>
    <loc>${baseUrl}${page.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-navy-dark">
      <Header />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Plan du <span className="text-gradient">Site</span>
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto mb-6">
              Découvrez toutes les pages de notre site web organisées par catégories
            </p>
            <div className="flex gap-4 justify-center">
              <Button 
                onClick={downloadXMLSitemap} 
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-white"
              >
                <Download className="mr-2 h-4 w-4" />
                Télécharger sitemap.xml
              </Button>
              <Button
                onClick={() => window.open(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-sitemap?domain=agencehds.fr`, '_blank')}
                className="bg-primary hover:bg-primary/90"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Voir sitemap.xml
              </Button>
            </div>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Static Pages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card className="bg-navy-medium border-navy-light h-full">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Pages Principales
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {staticPages.map((page) => (
                      <li key={page.loc}>
                        <Link
                          to={page.loc}
                          className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 group"
                        >
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          {page.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>

            {/* City Pages */}
            {cityPages.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <Card className="bg-navy-medium border-navy-light h-full">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Pages Villes ({cityPages.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 max-h-96 overflow-y-auto">
                      {cityPages.map((city) => (
                        <li key={city.slug}>
                          <Link
                            to={`/ville/${city.slug}`}
                            className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 group"
                          >
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            Agence Web {city.nom}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Blog Posts */}
            {blogPosts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Card className="bg-navy-medium border-navy-light h-full">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Articles Blog ({blogPosts.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 max-h-96 overflow-y-auto">
                      {blogPosts.map((post) => (
                        <li key={post.slug}>
                          <Link
                            to={`/blog/${post.slug}`}
                            className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 group"
                          >
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            {post.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <Card className="bg-navy-medium border-navy-light h-full">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Projets ({projects.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 max-h-96 overflow-y-auto">
                      {projects.map((project) => (
                        <li key={project.slug}>
                          <Link
                            to={`/projets/${project.slug}`}
                            className="text-gray-400 hover:text-primary transition-colors flex items-center gap-2 group"
                          >
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            {project.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Sitemap;
