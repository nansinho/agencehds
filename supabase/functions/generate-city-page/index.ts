import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { nom, departement, region, code_postal } = await req.json();
    
    if (!nom || !departement || !region) {
      return new Response(
        JSON.stringify({ error: 'Nom, département et région sont requis' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'Configuration incorrecte' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate slug
    const slug = nom.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Generate content with AI
    const prompt = `Tu es un expert en rédaction web SEO pour une agence digitale nommée "HDS" basée à Aix-en-Provence.

Génère du contenu optimisé SEO pour une page dédiée à la ville de ${nom} (${departement}, ${region}).

Contexte :
- HDS est une agence de développement web qui crée des sites internet et applications web sur mesure
- Services : sites web sur mesure, e-commerce, applications web, maintenance, hébergement, SEO
- Technologies : React, WordPress, IA, solutions modernes et performantes
- Zone d'intervention : toute la France, avec une présence et expertise locale à ${nom}
- Spécialités : design sur mesure, performance web, accessibilité, référencement naturel

Génère un contenu structuré en HTML avec :

1. Un titre principal H1 accrocheur mentionnant ${nom} (max 60 caractères)
2. Une introduction captivante de 3-4 paragraphes :
   - Présenter HDS et sa mission
   - Expliquer pourquoi nous sommes le partenaire idéal à ${nom}
   - Mentionner des détails locaux pertinents (économie, tissu entrepreneurial de ${region})
3. Une section "Nos services à ${nom}" avec 5-6 services détaillés :
   - Création de sites vitrine et e-commerce
   - Applications web sur mesure
   - Refonte et modernisation
   - Maintenance et support technique
   - Hébergement et performance
   - SEO et stratégie digitale
4. Une section "Pourquoi choisir HDS à ${nom}" avec 4-5 avantages concrets :
   - Expertise technique et créative
   - Accompagnement personnalisé
   - Technologies modernes et performantes
   - Support réactif et proximité
   - Tarifs transparents et compétitifs
5. Une section "Notre expertise dans ${region}" :
   - Types de projets réalisés dans la région
   - Secteurs d'activité accompagnés
   - Témoignages clients (génériques mais crédibles)
6. Une section "Technologies et méthodologie" :
   - React, TypeScript, Tailwind CSS
   - WordPress, WooCommerce
   - Hébergement performant
   - Approche agile et itérative
7. Un appel à l'action fort avec coordonnées et invitation au contact

Important :
- Ton professionnel mais chaleureux et accessible
- Intégration naturelle des mots-clés locaux (${nom}, ${departement}, ${region}, "agence web", "développement")
- Exemples concrets et cas d'usage réels
- Éviter le jargon technique excessif
- Structure HTML sémantique (h1, h2, h3, p, ul, li, section)
- Classes Tailwind : text-2xl font-bold mb-6 pour h2, text-xl font-semibold mb-4 pour h3, mb-4 pour p, etc.
- Longueur : 1200-1500 mots pour un contenu riche
- Aucun contenu générique type "Lorem ipsum" ou placeholder

Retourne UNIQUEMENT le HTML, sans balises <html>, <head> ou <body>.`;

    console.log('Calling Lovable AI for content generation...');
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'Tu es un rédacteur web SEO expert. Réponds uniquement avec du HTML bien structuré et professionnel.' },
          { role: 'user', content: prompt }
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI API error:', aiResponse.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Erreur lors de la génération du contenu' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    const contenu = aiData.choices[0].message.content;

    // Generate hero image with AI
    console.log('Generating hero image...');
    const heroImagePrompt = `Create a beautiful, professional hero image for a web agency landing page about ${nom}, France. 
    Style: modern, clean, vibrant. 
    Elements: abstract representation of ${nom} with digital/tech elements (code, web design), professional color palette (blues, purples, modern gradients).
    No text, no logos, just visual atmosphere. High quality, 16:9 landscape format.`;

    const heroImageResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image',
        messages: [
          { role: 'user', content: heroImagePrompt }
        ],
        modalities: ['image', 'text']
      }),
    });

    let heroImage = null;
    if (heroImageResponse.ok) {
      const heroImageData = await heroImageResponse.json();
      heroImage = heroImageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      console.log('Hero image generated successfully');
    } else {
      console.error('Failed to generate hero image:', await heroImageResponse.text());
    }

    // Generate meta title and description
    const metaTitle = `Agence Web HDS à ${nom} | Création de Sites Internet ${departement}`;
    const metaDescription = `Agence digitale HDS : création de sites web et applications sur mesure à ${nom} (${departement}). Expertise React, WordPress, e-commerce. Devis gratuit.`;

    // Generate external links suggestions
    const liensExternes = [
      {
        nom: `Office de Tourisme de ${nom}`,
        url: `https://www.google.com/search?q=office+tourisme+${slug}`,
        description: `Découvrir ${nom} et ses attractions`
      },
      {
        nom: `Mairie de ${nom}`,
        url: `https://www.google.com/search?q=mairie+${slug}`,
        description: `Site officiel de la mairie`
      },
      {
        nom: `CCI ${region}`,
        url: `https://www.google.com/search?q=cci+${region.toLowerCase().replace(/ /g, '+')}`,
        description: `Chambre de Commerce et d\'Industrie`
      }
    ];

    // Insert into database
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from('city_pages')
      .insert({
        nom,
        slug,
        departement,
        region,
        code_postal,
        contenu,
        meta_title: metaTitle,
        meta_description: metaDescription,
        liens_externes: liensExternes,
        hero_image: heroImage,
        service_images: [],
        statut: 'draft'
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      return new Response(
        JSON.stringify({ error: 'Erreur lors de l\'enregistrement' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('City page generated successfully:', data.id);
    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-city-page:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erreur inconnue' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});