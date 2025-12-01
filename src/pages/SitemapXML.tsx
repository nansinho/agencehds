import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const SitemapXML = () => {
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

      // Générer le XML avec indentation propre
      const urlEntries = routes.map(route => 
        `  <url>
    <loc>${baseUrl}${route.path}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
      ).join('\n');

      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urlEntries}
</urlset>`;

      // Créer un nouveau document HTML minimal avec le XML
      const newDoc = document.implementation.createHTMLDocument('Sitemap');
      newDoc.documentElement.innerHTML = `
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              margin: 0;
              padding: 20px;
              font-family: 'Courier New', monospace;
              font-size: 13px;
              line-height: 1.6;
              background: #ffffff;
              color: #333;
            }
            pre {
              margin: 0;
              white-space: pre;
              word-wrap: normal;
              overflow-x: auto;
            }
          </style>
        </head>
        <body>
          <pre>${xmlContent.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
        </body>
      `;

      // Remplacer le document actuel
      document.open();
      document.write(newDoc.documentElement.outerHTML);
      document.close();

    } catch (error) {
      console.error('Error generating sitemap:', error);
      
      const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${window.location.origin}/</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>
</urlset>`;

      document.open();
      document.write(`<pre style="font-family: monospace; padding: 20px;">${fallbackXml.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`);
      document.close();
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#ffffff',
      fontFamily: 'monospace',
      padding: '20px'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚙️</div>
        <p style={{ color: '#666' }}>Génération du sitemap XML...</p>
      </div>
    </div>
  );
};

export default SitemapXML;
