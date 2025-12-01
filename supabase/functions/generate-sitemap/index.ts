import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Route {
  path: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const baseUrl = new URL(req.url).origin;
    const routes: Route[] = [];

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

    staticPages.forEach(page => {
      routes.push({
        path: page.path,
        lastmod: new Date().toISOString().split('T')[0],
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

    // Generate XML sitemap with proper XML escaping
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${routes.map(route => `  <url>
    <loc>${escapeXml(baseUrl + route.path)}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

    return new Response(sitemap, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        'X-Sitemap-Generated': new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
