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

  const highlightXML = (xml: string) => {
    return xml
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/(&lt;\?xml.*?\?&gt;)/g, '<span style="color: #569cd6;">$1</span>')
      .replace(/(&lt;\/?)(\w+)/g, '<span style="color: #4ec9b0;">$1$2</span>')
      .replace(/(&gt;)/g, '<span style="color: #4ec9b0;">$1</span>')
      .replace(/(\w+)=/g, '<span style="color: #9cdcfe;">$1</span>=')
      .replace(/="([^"]*)"/g, '=<span style="color: #ce9178;">"$1"</span>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<span style="color: #ce9178;">$1</span>');
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1e1e1e',
        fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace"
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚙️</div>
          <p style={{ color: '#cccccc' }}>Génération du sitemap XML...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#1e1e1e',
      color: '#d4d4d4',
      fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
      fontSize: '14px',
      lineHeight: '1.6',
      padding: '20px',
      overflow: 'auto'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{
          backgroundColor: '#252526',
          borderRadius: '6px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid #3e3e42'
          }}>
            <span style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: '#ff5f56'
            }}></span>
            <span style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: '#ffbd2e'
            }}></span>
            <span style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: '#27c93f'
            }}></span>
            <span style={{
              marginLeft: '12px',
              color: '#cccccc',
              fontSize: '13px'
            }}>sitemap.xml</span>
          </div>
          <pre
            style={{
              margin: 0,
              padding: 0,
              whiteSpace: 'pre',
              wordWrap: 'normal',
              overflowX: 'auto',
              color: '#d4d4d4'
            }}
            dangerouslySetInnerHTML={{ __html: highlightXML(xmlContent) }}
          />
        </div>
      </div>
    </div>
  );
};

export default SitemapXML;
