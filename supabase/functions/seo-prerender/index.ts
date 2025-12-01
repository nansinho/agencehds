import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Bot user agents to detect
const BOT_USER_AGENTS = [
  'googlebot',
  'bingbot',
  'slurp',
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'facebookexternalhit',
  'twitterbot',
  'linkedinbot',
  'whatsapp',
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const userAgent = req.headers.get('user-agent')?.toLowerCase() || '';
    
    console.log('Request from user agent:', userAgent);
    console.log('Request URL:', url.pathname);

    // Check if it's a bot
    const isBot = BOT_USER_AGENTS.some(bot => userAgent.includes(bot));
    console.log('Is bot:', isBot);

    if (!isBot) {
      return new Response(
        JSON.stringify({ message: 'Not a bot, serve normal app' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const path = url.pathname;
    let html = '';

    // Generate HTML based on route
    if (path.startsWith('/blog/') && path !== '/blog') {
      // Blog post
      const slug = path.replace('/blog/', '');
      const { data: post } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (post) {
        html = generateBlogPostHTML(post);
      } else {
        html = generateNotFoundHTML();
      }
    } else if (path.startsWith('/projet/')) {
      // Project
      const slug = path.replace('/projet/', '');
      const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (project) {
        html = generateProjectHTML(project);
      } else {
        html = generateNotFoundHTML();
      }
    } else if (path === '/blog') {
      // Blog list
      const { data: posts } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(20);

      html = generateBlogListHTML(posts || []);
    } else if (path === '/projets') {
      // Projects list
      const { data: projects } = await supabase
        .from('projects')
        .select('*')
        .order('order_index', { ascending: true });

      html = generateProjectsListHTML(projects || []);
    } else {
      // Static page
      html = generateStaticPageHTML(path);
    }

    // Return pre-rendered HTML
    return new Response(html, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });

  } catch (error) {
    console.error('Error in seo-prerender:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateBlogPostHTML(post: any): string {
  const baseUrl = 'https://agencehds.fr';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${post.seo_title || post.title} | Agence HDS Blog</title>
  <meta name="description" content="${post.seo_description || post.excerpt || ''}">
  <meta name="keywords" content="${post.seo_keywords || ''}">
  <link rel="canonical" href="${baseUrl}/blog/${post.slug}">
  
  <!-- Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:url" content="${baseUrl}/blog/${post.slug}">
  <meta property="og:title" content="${post.title}">
  <meta property="og:description" content="${post.excerpt || ''}">
  ${post.featured_image ? `<meta property="og:image" content="${post.featured_image}">` : ''}
  <meta property="article:published_time" content="${post.published_at}">
  ${post.category ? `<meta property="article:section" content="${post.category}">` : ''}
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${post.title}">
  <meta name="twitter:description" content="${post.excerpt || ''}">
  ${post.featured_image ? `<meta name="twitter:image" content="${post.featured_image}">` : ''}
  
  <style>
    body { font-family: 'Sora', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; line-height: 1.6; }
    header { background: #1a1f2e; color: white; padding: 40px 20px; margin-bottom: 30px; border-radius: 8px; }
    h1 { font-size: 2.5rem; margin-bottom: 10px; }
    .meta { opacity: 0.9; font-size: 1.1rem; margin-bottom: 15px; }
    .category { background: #3b82f6; padding: 5px 15px; border-radius: 20px; display: inline-block; }
    article { font-size: 1.1rem; }
    img { max-width: 100%; height: auto; }
    footer { margin-top: 60px; padding: 20px; background: #f9fafb; border-radius: 8px; }
  </style>
</head>
<body>
  <header>
    <h1>${post.title}</h1>
    <div class="meta">${post.excerpt || ''}</div>
    ${post.category ? `<span class="category">${post.category}</span>` : ''}
  </header>
  
  <main>
    ${post.featured_image ? `<img src="${post.featured_image}" alt="${post.title}" style="width: 100%; border-radius: 8px; margin-bottom: 30px;">` : ''}
    <article>${post.content}</article>
    
    ${post.tags && Array.isArray(post.tags) && post.tags.length > 0 ? `
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
        <h3>Mots-clés</h3>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          ${post.tags.map((tag: string) => `<span style="background: #f3f4f6; padding: 5px 15px; border-radius: 15px;">${tag}</span>`).join('')}
        </div>
      </div>
    ` : ''}
  </main>
  
  <footer>
    <p><strong>Agence HDS</strong> - Agence digitale créative</p>
    <p>Email: contact@agencehds.fr</p>
    <p><a href="${baseUrl}">Retour à l'accueil</a> | <a href="${baseUrl}/blog">Tous les articles</a></p>
  </footer>
  
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": "${post.title}",
    "description": "${post.excerpt || ''}",
    "image": "${post.featured_image || ''}",
    "datePublished": "${post.published_at}",
    "dateModified": "${post.updated_at}",
    "author": {
      "@type": "Organization",
      "name": "Agence HDS"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Agence HDS",
      "logo": {
        "@type": "ImageObject",
        "url": "${baseUrl}/logo-official.svg"
      }
    }
  }
  </script>
</body>
</html>`;
}

function generateProjectHTML(project: any): string {
  const baseUrl = 'https://agencehds.fr';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.title} | Portfolio Agence HDS</title>
  <meta name="description" content="${project.short_description || project.description}">
  <link rel="canonical" href="${baseUrl}/projet/${project.slug}">
  
  <meta property="og:type" content="website">
  <meta property="og:url" content="${baseUrl}/projet/${project.slug}">
  <meta property="og:title" content="${project.title}">
  <meta property="og:description" content="${project.short_description || ''}">
  ${project.featured_image ? `<meta property="og:image" content="${project.featured_image}">` : ''}
  
  <style>
    body { font-family: 'Sora', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; line-height: 1.6; }
    header { background: #1a1f2e; color: white; padding: 40px 20px; margin-bottom: 30px; border-radius: 8px; }
    h1 { font-size: 2.5rem; margin-bottom: 10px; }
    img { max-width: 100%; height: auto; border-radius: 8px; }
    .tech { background: #dbeafe; color: #1e40af; padding: 5px 15px; border-radius: 15px; display: inline-block; margin: 5px; font-weight: 600; }
    footer { margin-top: 60px; padding: 20px; background: #f9fafb; border-radius: 8px; }
  </style>
</head>
<body>
  <header>
    <h1>${project.title}</h1>
    <p style="font-size: 1.2rem; opacity: 0.9;">${project.short_description || ''}</p>
    <span style="background: #3b82f6; padding: 5px 15px; border-radius: 20px;">${project.category}</span>
  </header>
  
  <main>
    ${project.featured_image ? `<img src="${project.featured_image}" alt="${project.title}" style="margin-bottom: 30px;">` : ''}
    <div>${project.description}</div>
    
    ${project.technologies && Array.isArray(project.technologies) && project.technologies.length > 0 ? `
      <div style="margin-top: 40px;">
        <h3>Technologies utilisées</h3>
        <div>
          ${project.technologies.map((tech: string) => `<span class="tech">${tech}</span>`).join('')}
        </div>
      </div>
    ` : ''}
    
    ${project.project_url ? `
      <div style="margin-top: 30px;">
        <a href="${project.project_url}" style="background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">
          Voir le projet →
        </a>
      </div>
    ` : ''}
  </main>
  
  <footer>
    <p><strong>Agence HDS</strong> - Portfolio de projets web</p>
    <p>Email: contact@agencehds.fr</p>
    <p><a href="${baseUrl}">Accueil</a> | <a href="${baseUrl}/projets">Tous les projets</a></p>
  </footer>
</body>
</html>`;
}

function generateBlogListHTML(posts: any[]): string {
  const baseUrl = 'https://agencehds.fr';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Blog - Actualités Web & SEO | Agence HDS</title>
  <meta name="description" content="Découvrez nos articles sur le développement web, le SEO, WordPress, WooCommerce et les dernières tendances digitales.">
  <link rel="canonical" href="${baseUrl}/blog">
  <style>
    body { font-family: 'Sora', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; }
    .post { border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
    .post h2 { margin-top: 0; }
    .post a { color: #3b82f6; text-decoration: none; }
  </style>
</head>
<body>
  <header style="background: #1a1f2e; color: white; padding: 40px 20px; margin-bottom: 30px; border-radius: 8px;">
    <h1>Blog Agence HDS</h1>
    <p>Actualités web, SEO et développement</p>
  </header>
  
  <main>
    ${posts.map(post => `
      <article class="post">
        <h2><a href="${baseUrl}/blog/${post.slug}">${post.title}</a></h2>
        <p>${post.excerpt || ''}</p>
        <a href="${baseUrl}/blog/${post.slug}">Lire la suite →</a>
      </article>
    `).join('')}
  </main>
  
  <footer style="margin-top: 60px; padding: 20px; background: #f9fafb; border-radius: 8px;">
    <p><strong>Agence HDS</strong></p>
    <p><a href="${baseUrl}">Accueil</a></p>
  </footer>
</body>
</html>`;
}

function generateProjectsListHTML(projects: any[]): string {
  const baseUrl = 'https://agencehds.fr';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Portfolio - Nos Réalisations Web | Agence HDS</title>
  <meta name="description" content="Découvrez notre portfolio de sites web et applications réalisés.">
  <link rel="canonical" href="${baseUrl}/projets">
  <style>
    body { font-family: 'Sora', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; }
    .project { border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
    .project h2 { margin-top: 0; }
    .project a { color: #3b82f6; text-decoration: none; }
  </style>
</head>
<body>
  <header style="background: #1a1f2e; color: white; padding: 40px 20px; margin-bottom: 30px; border-radius: 8px;">
    <h1>Portfolio Agence HDS</h1>
    <p>Nos réalisations web</p>
  </header>
  
  <main>
    ${projects.map(project => `
      <article class="project">
        <h2><a href="${baseUrl}/projet/${project.slug}">${project.title}</a></h2>
        <p>${project.short_description || ''}</p>
        <span style="background: #dbeafe; padding: 5px 15px; border-radius: 15px;">${project.category}</span>
        <br><br>
        <a href="${baseUrl}/projet/${project.slug}">Voir le projet →</a>
      </article>
    `).join('')}
  </main>
  
  <footer style="margin-top: 60px; padding: 20px; background: #f9fafb; border-radius: 8px;">
    <p><strong>Agence HDS</strong></p>
    <p><a href="${baseUrl}">Accueil</a></p>
  </footer>
</body>
</html>`;
}

function generateStaticPageHTML(path: string): string {
  const baseUrl = 'https://agencehds.fr';
  const metadata = getPageMetadata(path);
  
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${metadata.title}</title>
  <meta name="description" content="${metadata.description}">
  <meta name="keywords" content="${metadata.keywords}">
  <link rel="canonical" href="${baseUrl}${path}">
  
  <style>
    body { font-family: 'Sora', sans-serif; max-width: 1200px; margin: 0 auto; padding: 20px; line-height: 1.8; }
    header { background: #1a1f2e; color: white; padding: 40px 20px; margin-bottom: 30px; border-radius: 8px; }
    h1 { font-size: 2.5rem; margin-bottom: 10px; }
    h2 { font-size: 2rem; margin-top: 40px; margin-bottom: 20px; }
    h3 { font-size: 1.5rem; margin-top: 30px; margin-bottom: 15px; }
    ul { font-size: 1.1rem; }
    footer { margin-top: 60px; padding: 20px; background: #f9fafb; border-radius: 8px; }
  </style>
</head>
<body>
  <header>
    <h1>${metadata.pageTitle}</h1>
    <p style="font-size: 1.2rem; opacity: 0.9;">${metadata.subtitle}</p>
  </header>
  
  <main>
    ${metadata.content}
  </main>
  
  <footer>
    <p><strong>Agence HDS</strong> - Agence digitale créative</p>
    <p>Email: contact@agencehds.fr | Téléphone: +33 1 23 45 67 89</p>
    <p><a href="${baseUrl}">Accueil</a> | <a href="${baseUrl}/services">Services</a> | <a href="${baseUrl}/contact">Contact</a></p>
    <p>&copy; 2025 Agence HDS - Tous droits réservés</p>
  </footer>
</body>
</html>`;
}

function getPageMetadata(path: string) {
  const pages: Record<string, any> = {
    '/': {
      title: 'Agence HDS - Création de Sites Web avec IA | Agence Digitale Créative',
      pageTitle: 'Agence HDS',
      subtitle: 'Agence digitale créative spécialisée en développement web avec IA',
      description: 'Créez des sites web intelligents propulsés par l\'IA avec Agence HDS. Spécialisés en développement web avec intelligence artificielle, branding, UI/UX design et marketing digital.',
      keywords: 'développement web, IA, intelligence artificielle, agence digitale, design, marketing',
      content: `
        <section>
          <h2>Agence de Développement Web Experte</h2>
          <p>Agence HDS est spécialisée dans la création de sites internet, d'applications web et de solutions digitales sur mesure.</p>
          
          <h3>Nos Services</h3>
          <ul>
            <li><strong>Création de Sites Web</strong> - Sites vitrine, e-commerce et applications web personnalisées</li>
            <li><strong>Développement WordPress & WooCommerce</strong> - Solutions e-commerce performantes</li>
            <li><strong>Intelligence Artificielle</strong> - Intégration d'IA pour automatiser vos processus</li>
            <li><strong>SEO & Référencement</strong> - Optimisation pour les moteurs de recherche</li>
            <li><strong>Maintenance & Support</strong> - Suivi technique et mises à jour régulières</li>
          </ul>
          
          <h3>Technologies</h3>
          <p>WordPress, WooCommerce, React, TypeScript, Supabase, Intelligence Artificielle, SEO</p>
        </section>
      `
    },
    '/services': {
      title: 'Nos Services - Développement Web & Digital | Agence HDS',
      pageTitle: 'Nos Services',
      subtitle: 'Solutions digitales complètes pour votre entreprise',
      description: 'Découvrez nos services : création de sites web, applications sur mesure, e-commerce, maintenance et optimisation SEO.',
      keywords: 'services web, développement application, création site, e-commerce, maintenance web',
      content: `
        <section>
          <h2>Nos Services Web</h2>
          <p>Agence HDS vous accompagne dans tous vos projets digitaux.</p>
          
          <h3>Création de Sites Web</h3>
          <p>Sites vitrine, e-commerce, applications web sur mesure avec les dernières technologies.</p>
          
          <h3>Développement WordPress & WooCommerce</h3>
          <p>Expertise en création de boutiques en ligne performantes et optimisées pour le SEO.</p>
          
          <h3>Intelligence Artificielle</h3>
          <p>Intégration d'IA pour automatiser et améliorer vos processus métier.</p>
          
          <h3>SEO & Référencement Naturel</h3>
          <p>Optimisation complète pour améliorer votre visibilité sur Google.</p>
        </section>
      `
    },
    '/contact': {
      title: 'Contact - Devis Gratuit | Agence HDS',
      pageTitle: 'Contactez-nous',
      subtitle: 'Parlons de votre projet',
      description: 'Contactez-nous pour votre projet web. Devis gratuit et sans engagement.',
      keywords: 'contact agence web, devis gratuit, demande projet web',
      content: `
        <section>
          <h2>Prenons Contact</h2>
          <p>Vous avez un projet web ? Parlons-en !</p>
          
          <h3>Email</h3>
          <p>contact@agencehds.fr</p>
          
          <h3>Téléphone</h3>
          <p>+33 1 23 45 67 89</p>
          
          <h3>Demande de Devis</h3>
          <p>Obtenez un devis gratuit et personnalisé pour votre projet.</p>
        </section>
      `
    }
  };

  return pages[path] || pages['/'];
}

function generateNotFoundHTML(): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page non trouvée | Agence HDS</title>
  <meta name="robots" content="noindex">
</head>
<body style="font-family: 'Sora', sans-serif; max-width: 1200px; margin: 0 auto; padding: 40px; text-align: center;">
  <h1>Page non trouvée</h1>
  <p>La page que vous cherchez n'existe pas.</p>
  <a href="https://agencehds.fr" style="color: #3b82f6; text-decoration: none;">Retour à l'accueil →</a>
</body>
</html>`;
}
