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

  const formatXMLWithColors = (xml: string) => {
    const lines = xml.split('\n');
    return lines.map((line, index) => {
      if (line.includes('<?xml')) {
        return <div key={index}><span style={{color: '#808080'}}>{line}</span></div>;
      }
      
      if (line.trim().startsWith('<!--')) {
        return <div key={index}><span style={{color: '#6A9955'}}>{line}</span></div>;
      }
      
      const indentation = line.match(/^\s*/)?.[0] || '';
      const content = line.trim();
      
      if (content.startsWith('</')) {
        const tagMatch = content.match(/<\/(\w+)>/);
        if (tagMatch) {
          return (
            <div key={index}>
              {indentation}
              <span style={{color: '#808080'}}>&lt;/</span>
              <span style={{color: '#4EC9B0'}}>{tagMatch[1]}</span>
              <span style={{color: '#808080'}}>&gt;</span>
            </div>
          );
        }
      }
      
      if (content.startsWith('<')) {
        const tagMatch = content.match(/<(\w+)(.*?)>/);
        if (tagMatch) {
          const [, tagName, attributes] = tagMatch;
          const attrParts = attributes.match(/(\w+)="([^"]*)"/g) || [];
          
          return (
            <div key={index}>
              {indentation}
              <span style={{color: '#808080'}}>&lt;</span>
              <span style={{color: '#4EC9B0'}}>{tagName}</span>
              {attrParts.map((attr, i) => {
                const [name, value] = attr.split('=');
                return (
                  <span key={i}>
                    {' '}<span style={{color: '#9CDCFE'}}>{name}</span>
                    <span style={{color: '#D4D4D4'}}>=</span>
                    <span style={{color: '#CE9178'}}>{value}</span>
                  </span>
                );
              })}
              <span style={{color: '#808080'}}>&gt;</span>
              {content.includes('</') && (
                <>
                  <span style={{color: '#D4D4D4'}}>{content.match(/>([^<]+)</)?.[1]}</span>
                  <span style={{color: '#808080'}}>&lt;/</span>
                  <span style={{color: '#4EC9B0'}}>{content.match(/<\/(\w+)>/)?.[1]}</span>
                  <span style={{color: '#808080'}}>&gt;</span>
                </>
              )}
            </div>
          );
        }
      }
      
      return <div key={index}>{line}</div>;
    });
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
    <div style={{
      margin: 0,
      padding: '20px',
      minHeight: '100vh',
      backgroundColor: '#1e1e1e',
      fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
      fontSize: '14px',
      lineHeight: '1.8',
      overflowX: 'auto'
    }}>
      {formatXMLWithColors(xmlContent)}
    </div>
  );
};

export default SitemapXML;
