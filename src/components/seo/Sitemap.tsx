// Ce composant génère un sitemap dynamique pour le SEO
// Pour utiliser : créer une route /sitemap.xml qui appelle generateSitemap()

interface SitemapUrl {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: number;
}

export const generateSitemap = async (): Promise<string> => {
  const baseUrl = window.location.origin;
  const today = new Date().toISOString().split('T')[0];

  // Pages statiques principales
  const staticPages: SitemapUrl[] = [
    {
      loc: `${baseUrl}/`,
      lastmod: today,
      changefreq: 'daily',
      priority: 1.0,
    },
    {
      loc: `${baseUrl}/services`,
      lastmod: today,
      changefreq: 'weekly',
      priority: 0.9,
    },
    {
      loc: `${baseUrl}/tarifs`,
      lastmod: today,
      changefreq: 'weekly',
      priority: 0.9,
    },
    {
      loc: `${baseUrl}/a-propos`,
      lastmod: today,
      changefreq: 'monthly',
      priority: 0.7,
    },
    {
      loc: `${baseUrl}/contact`,
      lastmod: today,
      changefreq: 'monthly',
      priority: 0.8,
    },
    {
      loc: `${baseUrl}/commander`,
      lastmod: today,
      changefreq: 'weekly',
      priority: 0.8,
    },
    {
      loc: `${baseUrl}/commander-heures`,
      lastmod: today,
      changefreq: 'weekly',
      priority: 0.7,
    },
    {
      loc: `${baseUrl}/commander-maintenance`,
      lastmod: today,
      changefreq: 'weekly',
      priority: 0.7,
    },
    {
      loc: `${baseUrl}/projets`,
      lastmod: today,
      changefreq: 'weekly',
      priority: 0.8,
    },
    {
      loc: `${baseUrl}/blog`,
      lastmod: today,
      changefreq: 'daily',
      priority: 0.8,
    },
  ];

  // Générer le XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${staticPages
  .map(
    (page) => `  <url>
    <loc>${page.loc}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return xml;
};
