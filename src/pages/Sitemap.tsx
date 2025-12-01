import { useEffect } from "react";

const Sitemap = () => {
  useEffect(() => {
    const baseUrl = window.location.origin;
    const today = new Date().toISOString().split('T')[0];

    const pages = [
      { loc: '/', priority: '1.0', changefreq: 'daily' },
      { loc: '/services', priority: '0.9', changefreq: 'weekly' },
      { loc: '/tarifs', priority: '0.9', changefreq: 'weekly' },
      { loc: '/a-propos', priority: '0.7', changefreq: 'monthly' },
      { loc: '/contact', priority: '0.8', changefreq: 'monthly' },
      { loc: '/commander', priority: '0.8', changefreq: 'weekly' },
      { loc: '/commander-heures', priority: '0.7', changefreq: 'weekly' },
      { loc: '/commander-maintenance', priority: '0.7', changefreq: 'weekly' },
      { loc: '/projets', priority: '0.8', changefreq: 'weekly' },
      { loc: '/blog', priority: '0.8', changefreq: 'daily' },
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${pages.map(page => `  <url>
    <loc>${baseUrl}${page.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

    // Créer un blob avec le XML et télécharger
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Rediriger vers l'accueil après téléchargement
    setTimeout(() => {
      window.location.href = '/';
    }, 100);
  }, []);

  return (
    <div className="min-h-screen bg-navy-dark flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-white text-2xl mb-4">Génération du sitemap.xml...</h1>
        <p className="text-gray-400">Le téléchargement va démarrer automatiquement.</p>
      </div>
    </div>
  );
};

export default Sitemap;
