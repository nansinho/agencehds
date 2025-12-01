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

    // Generate unique variations for content diversity
    const contentAngles = [
      "expertise technique et innovation",
      "accompagnement personnalisé et proximité",
      "solutions sur mesure et performance",
      "transformation digitale et croissance",
      "créativité et excellence web"
    ];
    const selectedAngle = contentAngles[Math.floor(Math.random() * contentAngles.length)];

    const toneVariations = [
      "professionnel et enthousiaste",
      "chaleureux et expert",
      "moderne et dynamique",
      "accessible et rassurant"
    ];
    const selectedTone = toneVariations[Math.floor(Math.random() * toneVariations.length)];

    // Generate content with AI - with unique variations
    const prompt = `Tu es un expert en rédaction web SEO pour une agence digitale nommée "HDS" basée à Aix-en-Provence.

Génère du contenu optimisé SEO UNIQUE pour une page dédiée à la ville de ${nom} (${departement}, ${region}).

ANGLE ÉDITORIAL : Focus sur ${selectedAngle}
TON : ${selectedTone}

Contexte :
- HDS est une agence de développement web qui crée des sites internet et applications web sur mesure
- Services : sites web sur mesure, e-commerce, applications web, maintenance, hébergement, SEO
- Technologies : React, WordPress, IA, solutions modernes et performantes
- Zone d'intervention : toute la France, avec une présence et expertise locale à ${nom}
- Spécialités : design sur mesure, performance web, accessibilité, référencement naturel

IMPORTANT : Génère un contenu TOTALEMENT ORIGINAL. Varie les formulations, les exemples, les angles d'approche. 
Ne réutilise JAMAIS les mêmes phrases ou structures que pour d'autres villes.

Génère un contenu structuré en HTML avec :

1. Un titre principal H1 unique et accrocheur mentionnant ${nom} (max 60 caractères)
   Exemples de variations : "Votre Agence Web à ${nom}", "Création de Sites à ${nom}", "Développement Web ${nom}"

2. Une introduction captivante et ORIGINALE de 3-4 paragraphes :
   - Ouvrir avec un fait intéressant sur ${nom} ou son économie locale
   - Présenter HDS avec un angle unique selon le focus choisi
   - Expliquer pourquoi nous sommes différents à ${nom}
   - Mentionner des détails locaux pertinents (secteur économique dominant, entreprises typiques de ${region})

3. Une section "Nos services à ${nom}" avec 5-6 services détaillés avec des EXEMPLES CONCRETS :
   - Sites vitrine : cas d'usage spécifique à ${nom}
   - E-commerce : type de commerces locaux
   - Applications web : besoins métier de la région
   - Refonte : problématiques courantes
   - Maintenance : approche personnalisée
   - SEO local : stratégie pour ${nom}

4. Une section "Pourquoi choisir HDS à ${nom}" avec 4-5 avantages UNIQUES :
   - Chaque avantage doit avoir un titre créatif et différent
   - Exemples concrets adaptés au contexte de ${nom}
   - Témoignages clients génériques mais crédibles et variés

5. Une section créative sur "Notre expertise dans ${region}" :
   - Projets types adaptés à l'économie locale
   - Secteurs que nous accompagnons dans la région
   - Méthodologie adaptée au tissu économique local

6. Une section "Technologies et méthodologie" présentée de façon ORIGINALE :
   - Stack technique expliqué simplement
   - Processus de travail unique
   - Garanties et engagements

7. Un appel à l'action CRÉATIF et personnalisé pour ${nom}

DIRECTIVES DE STYLE :
- Ton ${selectedTone} - À RESPECTER STRICTEMENT
- Vocabulaire varié, éviter les répétitions
- Phrases de longueurs variées
- Exemples locaux concrets et réalistes
- Structure HTML sémantique (h1, h2, h3, p, ul, li, section, article)
- Classes Tailwind : text-2xl font-bold mb-6 text-primary pour h2, text-xl font-semibold mb-4 pour h3, mb-4 leading-relaxed pour p
- Longueur : 1200-1500 mots riches et informatifs
- ZÉRO contenu générique, lorem ipsum ou placeholder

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

    // Generate hero image with AI - unique variations
    console.log('Generating hero image...');
    const imageStyles = [
      "modern minimalist with geometric shapes",
      "vibrant gradient with abstract tech elements",
      "professional corporate with clean lines",
      "creative artistic with digital motifs",
      "dynamic futuristic with neon accents"
    ];
    const selectedStyle = imageStyles[Math.floor(Math.random() * imageStyles.length)];

    const heroImagePrompt = `Create a beautiful, professional hero image for a web agency landing page about ${nom}, France. 
    Style: ${selectedStyle}
    Elements: abstract representation of digital/web technology (code snippets, browser windows, responsive design), modern color palette.
    Mood: professional, innovative, trustworthy.
    Format: 16:9 landscape, high quality, no text, no logos.
    Color scheme: blues, purples, teals with modern gradients - vary the exact shades for uniqueness.`;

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