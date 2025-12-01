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
- Services : sites web sur mesure, e-commerce, applications web, maintenance
- Technologies : React, WordPress, IA, solutions modernes
- Zone d'intervention : toute la France, avec une présence dans ${nom}

Génère un contenu structuré en HTML avec :

1. Un titre principal H1 accrocheur (max 60 caractères)
2. Une introduction de 2-3 paragraphes présentant HDS et son expertise à ${nom}
3. Une section "Nos services à ${nom}" avec 4-5 services clés
4. Une section "Pourquoi choisir HDS à ${nom}" avec 3-4 avantages
5. Une section "Nos réalisations dans la région ${region}" 
6. Un paragraphe de conclusion avec appel à l'action

Important :
- Utilise un ton professionnel mais accessible
- Intègre naturellement des mots-clés locaux (${nom}, ${departement}, ${region})
- Reste authentique et évite le sur-optimisation
- Structure avec des balises HTML sémantiques (h2, h3, p, ul, li)
- Max 800-1000 mots
- Classes Tailwind : text-xl, font-semibold, mb-4 pour h2, etc.

Retourne UNIQUEMENT le HTML, sans balises <html>, <head> ou <body>.`;

    console.log('Calling Lovable AI...');
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'Tu es un rédacteur web SEO expert. Réponds uniquement avec du HTML bien structuré.' },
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