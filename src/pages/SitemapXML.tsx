import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const SitemapXML = () => {
  const [xmlContent, setXmlContent] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateSitemap();
  }, []);

  const generateSitemap = async () => {
    try {
      const baseUrl = window.location.origin;
      const today = new Date().toISOString().split('T')[0];

      const staticPages = [
        { path: '/', priority: '1.0', changefreq: 'daily' },
        { path: '/services', priority: '0.9', changefreq: 'weekly' },
        { path: '/a-propos', priority: '0.8', changefreq: 'monthly' },
        { path: '/projets', priority: '0.9', changefreq: 'weekly' },
        { path: '/tarifs', priority: '0.9', changefreq: 'weekly' },
        { path: '/contact', priority: '0.8', changefreq: 'monthly' },
        { path: '/blog', priority: '0.9', changefreq: 'daily' },
        { path: '/villes-couvertes', priority: '0.7', changefreq: 'weekly' },
        { path: '/commander', priority: '0.8', changefreq: 'weekly' },
        { path: '/commander-heures', priority: '0.7', changefreq: 'weekly' },
        { path: '/commander-maintenance', priority: '0.7', changefreq: 'weekly' },
      ];

      const routes: Array<{ path: string; lastmod: string; changefreq: string; priority: string }> = [];

      staticPages.forEach(page => {
        routes.push({
          path: page.path,
          lastmod: today,
          changefreq: page.changefreq,
          priority: page.priority,
        });
      });

      const { data: projects } = await supabase
        .from('projects')
        .select('slug, updated_at')
        .order('updated_at', { ascending: false });

      if (projects) {
        projects.forEach(project => {
          routes.push({
            path: `/projet/${project.slug}`,
            lastmod: project.updated_at.split('T')[0],
            changefreq: 'monthly',
            priority: '0.7',
          });
        });
      }

      const { data: posts } = await supabase
        .from('blog_posts')
        .select('slug, updated_at')
        .eq('status', 'published')
        .order('updated_at', { ascending: false });

      if (posts) {
        posts.forEach(post => {
          routes.push({
            path: `/blog/${post.slug}`,
            lastmod: post.updated_at.split('T')[0],
            changefreq: 'weekly',
            priority: '0.8',
          });
        });
      }

      const { data: cities } = await supabase
        .from('city_pages')
        .select('slug, updated_at')
        .eq('statut', 'published')
        .order('updated_at', { ascending: false });

      if (cities) {
        cities.forEach(city => {
          routes.push({
            path: `/ville/${city.slug}`,
            lastmod: city.updated_at.split('T')[0],
            changefreq: 'weekly',
            priority: '0.6',
          });
        });
      }

      const urlEntries = routes.map(route => 
        `  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
      ).join('\n');

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urlEntries}
</urlset>`;

      setXmlContent(xml);
      setLoading(false);
    } catch (error) {
      console.error('Error generating sitemap:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1e1e1e',
        color: '#d4d4d4',
        fontFamily: 'monospace'
      }}>
        <p>Génération du sitemap XML...</p>
      </div>
    );
  }

  return (
    <pre style={{
      margin: 0,
      padding: '20px',
      minHeight: '100vh',
      backgroundColor: '#1e1e1e',
      color: '#d4d4d4',
      fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
      fontSize: '14px',
      lineHeight: '1.6',
      whiteSpace: 'pre',
      overflowX: 'auto'
    }}>
      {xmlContent}
    </pre>
  );
};

export default SitemapXML;
