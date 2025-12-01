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

Génère du contenu optimisé SEO ULTRA DÉTAILLÉ et UNIQUE pour une page dédiée à la ville de ${nom} (${departement}, ${region}).

ANGLE ÉDITORIAL : Focus sur ${selectedAngle}
TON : ${selectedTone}

Contexte :
- HDS est une agence de développement web qui crée des sites internet et applications web sur mesure
- Services : sites web sur mesure, e-commerce, applications web, maintenance, hébergement, SEO local, refonte, UX/UI design
- Technologies : React, Next.js, WordPress, WooCommerce, PrestaShop, Shopify, Node.js, TypeScript, IA, hébergement performant
- Zone d'intervention : toute la France, avec une présence et expertise locale à ${nom}
- Spécialités : design responsive sur mesure, performance web, accessibilité RGAA, référencement naturel, sécurité web

MOTS CLÉS SEO À INTÉGRER NATURELLEMENT (répéter 3-5 fois chacun) :
- agence web ${nom}
- création site internet ${nom}
- développement web ${nom}
- site vitrine ${nom}
- e-commerce ${nom}
- refonte site web ${nom}
- agence digitale ${departement}
- création site ${region}
- développeur web ${nom}
- webdesign ${nom}
- application web ${nom}
- référencement ${nom}
- hébergement web ${nom}

IMPORTANT : Génère un contenu TOTALEMENT ORIGINAL de 2500-3000 mots. Varie les formulations, les exemples, les angles d'approche. 
Ne réutilise JAMAIS les mêmes phrases ou structures que pour d'autres villes.

Génère un contenu structuré en HTML avec :

1. Un titre principal H1 UNIQUE mentionnant ${nom} et un mot clé principal (max 65 caractères)
   Variations : "Agence Web ${nom} | Création Sites Internet ${departement}", "Développement Web ${nom} : Votre Partenaire Digital", "Création Site Internet ${nom} | Agence Web ${region}"

2. Une introduction captivante de 4-5 paragraphes (400-500 mots) :
   - Ouvrir avec un fait économique/culturel spécifique sur ${nom}
   - Présenter HDS avec chiffres concrets (12+ ans expérience, 200+ projets, etc.)
   - Décrire notre approche unique à ${nom} avec exemples précis
   - Mentionner les secteurs économiques locaux que nous servons (tourisme, commerce, artisanat, services, industrie, etc.)
   - Expliquer pourquoi une agence web locale fait la différence

3. Section "Nos Services d'Expertise Web à ${nom}" (800-1000 mots) :
   Chaque service avec 2-3 paragraphes détaillés :
   
   a) **Sites Vitrine Sur Mesure à ${nom}** :
      - Design responsive et moderne adapté à votre secteur
      - Architecture SEO optimisée pour ${nom}
      - Exemple concret : restaurant, cabinet médical, artisan, PME locale
      - Technologies : React, WordPress, performance optimale
      - Intégration réseaux sociaux, Google Maps, formulaires
   
   b) **E-commerce et Boutiques en Ligne ${nom}** :
      - WooCommerce, PrestaShop, Shopify selon vos besoins
      - Paiement sécurisé, gestion stock, livraison locale
      - Exemple : boutique mode, produits locaux, artisanat ${region}
      - Optimisation conversions, tunnel de vente efficace
      - Click & Collect pour commerces ${nom}
   
   c) **Applications Web Métier ${nom}** :
      - Solutions sur mesure React/Node.js
      - Gestion clients, planning, facturation, CRM
      - Exemples secteurs : santé, immobilier, services
      - API, bases de données, sécurité
      - Formation et documentation
   
   d) **Refonte et Modernisation ${nom}** :
      - Audit gratuit de votre site existant
      - Migration vers technologies modernes
      - Amélioration performance et SEO
      - Conservation du référencement acquis
      - Design actualisé aux tendances 2025
   
   e) **Maintenance et Support ${nom}** :
      - Contrats adaptés : Basic, Premium, Enterprise
      - Sauvegardes quotidiennes automatiques
      - Mises à jour sécurité et contenu
      - Support réactif basé en France
      - Monitoring 24/7, temps de réponse garanti
   
   f) **Référencement Local ${nom}** :
      - SEO on-page et technique
      - Google My Business optimisé
      - Stratégie contenu locale
      - Netlinking ${region}
      - Suivi positions et trafic

4. Section "Pourquoi Choisir Notre Agence Web à ${nom}" (500-600 mots) :
   5-6 avantages détaillés avec exemples :
   - **Expertise Locale et Connaissance de ${region}** : compréhension des enjeux locaux, présence terrain, réactivité
   - **Technologies Modernes et Performantes** : React, Next.js, hébergement SSD, CDN, temps de chargement <2s
   - **Accompagnement Personnalisé** : chef de projet dédié, formation, support continu
   - **Prix Transparents et Adaptés** : devis détaillé, pas de frais cachés, facilités de paiement
   - **Portfolio Diversifié** : +200 projets réussis, tous secteurs
   - **Garanties et Engagements** : délais respectés, satisfaction client 98%

5. Section "Notre Méthodologie de Travail à ${nom}" (400-500 mots) :
   - **Phase 1 : Découverte et Audit** : rendez-vous gratuit, analyse besoins, benchmark concurrents
   - **Phase 2 : Conception et Design** : maquettes, arborescence, validation
   - **Phase 3 : Développement** : code propre, tests qualité, optimisations
   - **Phase 4 : Recette et Formation** : tests utilisateurs, corrections, formation
   - **Phase 5 : Lancement et Suivi** : mise en ligne, référencement, analytics
   - **Phase 6 : Support Continu** : maintenance, évolutions, conseils

6. Section "Technologies et Stack Technique" (300-400 mots) :
   - **Frontend** : React, Next.js, TypeScript, Tailwind CSS, animations fluides
   - **Backend** : Node.js, PHP, bases de données MySQL/PostgreSQL
   - **CMS** : WordPress, headless CMS, interfaces admin custom
   - **E-commerce** : WooCommerce, PrestaShop, Shopify, paiements Stripe/PayPal
   - **Hébergement** : serveurs performants, SSL, CDN, backups automatiques
   - **Outils** : Git, tests automatisés, CI/CD, monitoring

7. Section "Secteurs et Clients à ${nom}" (300-400 mots) :
   Exemples concrets de secteurs servis :
   - Commerce et retail : boutiques, franchises
   - Restauration : restaurants, traiteurs, livraison
   - Services : cabinets, consultants, agences
   - Artisanat : artisans, métiers d'art
   - Tourisme : hôtels, locations, activités
   - Santé : cabinets médicaux, paramédicaux
   - Immobilier : agences, promoteurs
   - Industrie et B2B : PME, sous-traitants

8. Un appel à l'action FORT et personnalisé (150-200 mots) :
   - Urgence et bénéfices
   - Processus simple : contact > devis > réalisation
   - Coordonnées et disponibilité
   - Promesse : "Votre projet web à ${nom} mérite une agence qui vous comprend"

DIRECTIVES DE STYLE STRICTES :
- Ton ${selectedTone} - RESPECTER ABSOLUMENT
- Vocabulaire riche et varié, synonymes
- Phrases de 10 à 25 mots, rythme dynamique
- Exemples locaux ultra concrets et réalistes
- Chiffres et données précises (délais, performances, tarifs indicatifs)
- Structure HTML sémantique parfaite
- Classes Tailwind EXACTES : 
  * h2 : "text-2xl font-bold mb-6 text-primary"
  * h3 : "text-xl font-semibold mb-4 text-foreground"
  * p : "mb-4 leading-relaxed text-muted-foreground"
  * ul : "space-y-2 mb-4"
  * li : "flex items-start gap-2"
- Longueur MINIMALE : 2500 mots, OPTIMALE : 3000 mots
- Densité mots clés : 2-3% naturellement intégrés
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