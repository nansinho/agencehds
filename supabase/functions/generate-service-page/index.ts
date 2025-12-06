import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation schema
const servicePageSchema = z.object({
  serviceType: z.string().min(1).max(50).regex(/^[a-z-]+$/, "Invalid service type format"),
  serviceName: z.string().max(100).optional(),
  cityName: z.string().min(1).max(100).trim(),
  citySlug: z.string().min(1).max(100).regex(/^[a-z-]+$/, "Invalid city slug format"),
  departement: z.string().max(100),
  region: z.string().max(100),
});

const SERVICE_TYPES: Record<string, { name: string; keywords: string[] }> = {
  'creation-site': {
    name: 'Création Site Internet',
    keywords: ['création site internet', 'site vitrine', 'conception web', 'développement site']
  },
  'ecommerce': {
    name: 'E-commerce',
    keywords: ['e-commerce', 'boutique en ligne', 'site marchand', 'vente en ligne']
  },
  'refonte': {
    name: 'Refonte Site Web',
    keywords: ['refonte site', 'modernisation site', 'redesign web', 'mise à jour site']
  },
  'agence-web': {
    name: 'Agence Web',
    keywords: ['agence web', 'agence digitale', 'agence création site', 'prestataire web']
  },
  'developpement-web': {
    name: 'Développement Web',
    keywords: ['développement web', 'développeur web', 'programmation web', 'solutions digitales']
  },
  'maintenance': {
    name: 'Maintenance Web',
    keywords: ['maintenance site', 'mise à jour site', 'support technique', 'hébergement']
  },
  'referencement': {
    name: 'Référencement SEO',
    keywords: ['référencement SEO', 'SEO local', 'visibilité Google', 'positionnement web']
  }
};

// Admin role verification
async function verifyAdminRole(req: Request): Promise<{ isAdmin: boolean; error?: string }> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    return { isAdmin: false, error: 'No authorization header' };
  }

  const token = authHeader.replace('Bearer ', '');
  
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const supabase = createClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } }
  });

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { isAdmin: false, error: 'Invalid token or user not found' };
  }

  // Check admin role using service role client
  const serviceClient = createClient(
    supabaseUrl,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  const { data: roleData, error: roleError } = await serviceClient
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .single();

  if (roleError || !roleData) {
    return { isAdmin: false, error: 'User is not an admin' };
  }

  return { isAdmin: true };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify admin role
    const { isAdmin, error: authError } = await verifyAdminRole(req);
    if (!isAdmin) {
      console.error('Authorization failed:', authError);
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Unauthorized: Admin access required' 
      }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Parse and validate input
    const rawInput = await req.json();
    const validationResult = servicePageSchema.safeParse(rawInput);
    
    if (!validationResult.success) {
      console.error('Validation failed:', validationResult.error.errors);
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Invalid input data',
        details: validationResult.error.errors.map(e => e.message)
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { serviceType, serviceName, cityName, citySlug, departement, region } = validationResult.data;

    const serviceInfo = SERVICE_TYPES[serviceType] || { 
      name: serviceName || serviceType, 
      keywords: [serviceType] 
    };
    const finalServiceName = serviceName || serviceInfo.name;

    // Generate slug
    const slug = `${serviceType}-${citySlug}`.toLowerCase().replace(/\s+/g, '-');

    // Keywords for SEO
    const mainKeywords = [
      `${finalServiceName.toLowerCase()} ${cityName}`,
      `agence web ${cityName}`,
      `${serviceInfo.keywords[0]} ${cityName}`,
      `${finalServiceName.toLowerCase()} ${departement}`,
      `développeur web ${cityName}`
    ];

    console.log(`Generating service page: ${slug}`);

    // Generate content with AI
    const contentPrompt = `Tu es un expert SEO et copywriter. Génère du contenu HTML SEO ultra-optimisé pour une page de service localisée.

SERVICE: ${finalServiceName}
VILLE: ${cityName}
DÉPARTEMENT: ${departement}
RÉGION: ${region}
MOTS-CLÉS PRINCIPAUX: ${mainKeywords.join(', ')}

EXIGENCES STRICTES:
1. Minimum 2500 mots de contenu riche et pertinent
2. Densité du mot-clé principal "${finalServiceName.toLowerCase()} ${cityName}" : 2-3%
3. Mentionner la ville/département naturellement au moins 15 fois
4. Structure sémantique claire avec H2 et H3

STRUCTURE DU CONTENU:
<section class="mb-12">
  <h2 class="text-2xl md:text-3xl font-bold text-primary mb-6">[Titre H2 avec mot-clé]</h2>
  <p class="text-lg text-muted-foreground leading-relaxed mb-4">[Paragraphe 300-400 mots]</p>
</section>

SECTIONS OBLIGATOIRES:
1. Introduction captivante (400-500 mots) - contexte local, expertise, chiffres
2. Nos services de ${finalServiceName} à ${cityName} (600-800 mots) - détails techniques, méthodologie
3. Pourquoi choisir notre agence à ${cityName} (400-500 mots) - avantages locaux, réactivité
4. Notre expertise en ${departement} (300-400 mots) - expérience régionale, clients locaux
5. Processus de travail (300-400 mots) - étapes claires, délais
6. Nos garanties et engagements (200-300 mots)

LIENS INTERNES À INCLURE:
- <a href="/tarifs" class="text-primary hover:underline font-medium">nos tarifs</a>
- <a href="/contact" class="text-primary hover:underline font-medium">contactez-nous</a>
- <a href="/projets" class="text-primary hover:underline font-medium">nos réalisations</a>
- <a href="/ville/${citySlug}" class="text-primary hover:underline font-medium">${cityName}</a>

CTA FINAL:
<div class="mt-12 p-8 bg-primary/5 rounded-2xl border border-primary/20 text-center">
  <h3 class="text-2xl font-bold text-primary mb-4">Prêt à lancer votre projet à ${cityName} ?</h3>
  <p class="text-muted-foreground mb-6">Obtenez un devis gratuit personnalisé sous 24h</p>
  <a href="/contact" class="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors">
    Demander un devis gratuit
  </a>
</div>

IMPORTANT:
- Pas de balises HTML autour (pas de <html>, <body>, etc.)
- Pas de H1 (géré par le template)
- Classes Tailwind uniquement
- Contenu 100% original et professionnel
- Ton : expert mais accessible`;

    const contentResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'Tu es un expert SEO français spécialisé dans le contenu web localisé. Tu génères uniquement du HTML propre avec classes Tailwind.' },
          { role: 'user', content: contentPrompt }
        ],
      }),
    });

    if (!contentResponse.ok) {
      const errorText = await contentResponse.text();
      console.error('Content generation error:', errorText);
      throw new Error(`Content generation failed: ${contentResponse.status}`);
    }

    const contentData = await contentResponse.json();
    let generatedContent = contentData.choices?.[0]?.message?.content || '';
    
    // Clean up any markdown formatting
    generatedContent = generatedContent
      .replace(/```html\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    console.log('Content generated successfully');

    // Generate FAQ with AI
    const faqPrompt = `Génère 6 questions/réponses FAQ pour une page "${finalServiceName}" à ${cityName}.

FORMAT JSON STRICT:
[
  {
    "question": "Question pertinente avec le mot-clé ${cityName}?",
    "answer": "Réponse détaillée de 50-80 mots mentionnant ${cityName} et ${departement}."
  }
]

THÈMES DES QUESTIONS:
1. Délais pour ${finalServiceName} à ${cityName}
2. Tarifs et budget
3. Pourquoi choisir une agence locale à ${cityName}
4. Processus de travail
5. Garanties et support
6. Technologies utilisées

Retourne UNIQUEMENT le JSON, sans texte autour.`;

    const faqResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'Tu retournes uniquement du JSON valide, sans texte ni markdown autour.' },
          { role: 'user', content: faqPrompt }
        ],
      }),
    });

    let faqData: { question: string; answer: string }[] = [];
    if (faqResponse.ok) {
      const faqResult = await faqResponse.json();
      let faqText = faqResult.choices?.[0]?.message?.content || '[]';
      faqText = faqText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      try {
        faqData = JSON.parse(faqText);
      } catch (e) {
        console.error('FAQ parsing error:', e);
        faqData = [];
      }
    }

    console.log('FAQ generated:', faqData.length, 'questions');

    // Generate hero image
    let heroImageUrl = null;
    try {
      const imagePrompt = `Professional hero image for a web development agency service page. Theme: ${finalServiceName} in ${cityName}, France. Modern office environment with computers showing website designs, team collaboration, Mediterranean/Provence atmosphere. Clean, professional, tech-focused. 16:9 aspect ratio, ultra high resolution.`;

      const imageResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-image-preview',
          messages: [{ role: 'user', content: imagePrompt }],
          modalities: ['image', 'text'],
        }),
      });

      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        heroImageUrl = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url || null;
        console.log('Hero image generated:', heroImageUrl ? 'success' : 'no image');
      }
    } catch (imageError) {
      console.error('Image generation error:', imageError);
    }

    // Generate meta title and description
    const metaTitle = `${finalServiceName} ${cityName} | Agence Web HDS`;
    const metaDescription = `${finalServiceName} à ${cityName} (${departement}). Agence web experte en création de sites, e-commerce et référencement. Devis gratuit sous 24h.`;

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Insert into database
    const { data: insertedPage, error: insertError } = await supabase
      .from('service_pages')
      .insert({
        service_type: serviceType,
        service_name: finalServiceName,
        city_name: cityName,
        city_slug: citySlug,
        slug,
        meta_title: metaTitle.slice(0, 60),
        meta_description: metaDescription.slice(0, 160),
        contenu: generatedContent,
        hero_image: heroImageUrl,
        keywords: mainKeywords,
        faq: faqData,
        statut: 'draft'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      throw new Error(`Database insert failed: ${insertError.message}`);
    }

    console.log('Service page created:', insertedPage.id);

    return new Response(JSON.stringify({
      success: true,
      page: insertedPage,
      message: `Page "${slug}" créée avec succès`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-service-page:', error);
    return new Response(JSON.stringify({ 
      success: false,
      error: 'An error occurred while generating the service page'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
