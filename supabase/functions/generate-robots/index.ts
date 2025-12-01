import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Déterminer l'environnement basé sur l'URL de la requête
    const requestUrl = new URL(req.url);
    const isProduction = requestUrl.origin.includes('agencehds.fr');
    const baseUrl = isProduction ? 'https://agencehds.fr' : requestUrl.origin;

    // Récupérer les pages dynamiques pour une liste complète
    const { data: cities } = await supabase
      .from('city_pages')
      .select('slug')
      .eq('statut', 'published')
      .limit(100);

    const { data: posts } = await supabase
      .from('blog_posts')
      .select('slug')
      .eq('status', 'published')
      .limit(100);

    const { data: projects } = await supabase
      .from('projects')
      .select('slug')
      .limit(100);

    // Générer le robots.txt
    let robotsTxt = `# Robots.txt pour Agence HDS
# ${baseUrl}

`;

    if (isProduction) {
      // En production : autoriser tous les bots
      robotsTxt += `# Autoriser tous les bots sur les pages publiques
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /admin-new/
Disallow: /login
Disallow: /auth
Disallow: /client-login
Disallow: /client-dashboard/
Disallow: /security-settings/

# Bots spécifiques
User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /client-dashboard/

User-agent: Bingbot
Allow: /
Disallow: /admin/
Disallow: /client-dashboard/

User-agent: Twitterbot
Allow: /

User-agent: facebookexternalhit
Allow: /

`;
    } else {
      // En staging/dev : bloquer tous les bots
      robotsTxt += `# Environnement de développement - bloquer l'indexation
User-agent: *
Disallow: /

`;
    }

    // Ajouter les sitemaps uniquement en production
    if (isProduction) {
      robotsTxt += `# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

`;
    }

    // Ajouter crawl-delay
    robotsTxt += `# Crawl-delay pour éviter la surcharge
Crawl-delay: 1
`;

    // Ajouter des commentaires informatifs sur les pages disponibles
    if (isProduction && (cities?.length || posts?.length || projects?.length)) {
      robotsTxt += `\n# Pages disponibles:`;
      if (cities?.length) {
        robotsTxt += `\n# - ${cities.length} pages de villes`;
      }
      if (posts?.length) {
        robotsTxt += `\n# - ${posts.length} articles de blog`;
      }
      if (projects?.length) {
        robotsTxt += `\n# - ${projects.length} projets`;
      }
    }

    return new Response(robotsTxt, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=3600', // Cache 1h
      },
    });
  } catch (error) {
    console.error('Error generating robots.txt:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
