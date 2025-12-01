import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const SitemapXML = () => {
  const [xmlContent, setXmlContent] = useState<string>("");

  useEffect(() => {
    generateSitemap();
  }, []);

  const generateSitemap = async () => {
    try {
      const baseUrl = window.location.origin;
      const today = new Date().toISOString().split('T')[0];

      // Static pages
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

      // Add static pages
      staticPages.forEach(page => {
        routes.push({
          path: page.path,
          lastmod: today,
          changefreq: page.changefreq,
          priority: page.priority,
        });
      });

      // Dynamic project pages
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

      // Dynamic blog post pages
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

      // Dynamic city pages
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

      // Generate XML sitemap
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${routes.map(route => `  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

      setXmlContent(sitemap);
    } catch (error) {
      console.error('Error generating sitemap:', error);
      setXmlContent(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${window.location.origin}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>
</urlset>`);
    }
  };

  // Replace entire page with raw XML
  useEffect(() => {
    if (xmlContent) {
      // Clear all HTML and write raw XML
      const html = document.documentElement;
      html.innerHTML = '';
      
      const head = document.createElement('head');
      const meta = document.createElement('meta');
      meta.setAttribute('http-equiv', 'Content-Type');
      meta.setAttribute('content', 'application/xml; charset=utf-8');
      head.appendChild(meta);
      
      const body = document.createElement('body');
      body.style.margin = '0';
      body.style.padding = '0';
      body.style.fontFamily = 'monospace';
      body.textContent = xmlContent;
      
      html.appendChild(head);
      html.appendChild(body);
    }
  }, [xmlContent]);

  if (!xmlContent) {
    return (
      <div style={{ 
        padding: '20px', 
        backgroundColor: '#1e1e1e', 
        color: '#d4d4d4',
        fontFamily: 'monospace'
      }}>
        Génération du sitemap XML...
      </div>
    );
  }

  return null;
};

export default SitemapXML;
