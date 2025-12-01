import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Vérifier qu'une URL est présente dans le prompt
    const urlMatch = prompt.match(/https?:\/\/[^\s]+/);
    if (!urlMatch) {
      return new Response(
        JSON.stringify({ error: 'Veuillez inclure l\'URL du site web dans votre description (ex: https://example.com)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not found');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating project from prompt:', prompt);

    // Étape 1: Scraper le site web (URL obligatoire maintenant)
    let webContext = '';
    const websiteUrl = urlMatch[0];
    console.log('Scraping website:', websiteUrl);
    try {
      // Appeler l'edge function de scraping pour obtenir le vrai contenu
      const scrapeResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/scrape-website`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: websiteUrl }),
      });

      if (!scrapeResponse.ok) {
        console.error('Failed to fetch website content:', scrapeResponse.status);
        return new Response(
          JSON.stringify({ error: 'Impossible de récupérer le contenu du site. Vérifiez que l\'URL est accessible.' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const scrapeData = await scrapeResponse.json();
      if (!scrapeData.data || !scrapeData.data.markdown) {
        console.error('No content found in scraped data');
        return new Response(
          JSON.stringify({ error: 'Aucun contenu trouvé sur cette URL.' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      webContext = `
=== CONTENU RÉEL DU SITE WEB ${websiteUrl} ===
URL: ${websiteUrl}
Titre: ${scrapeData.data.title || 'Non disponible'}
Description meta: ${scrapeData.data.description || 'Non disponible'}

CONTENU MARKDOWN COMPLET:
${scrapeData.data.markdown.slice(0, 3000)}

RÈGLES STRICTES:
1. Utilise UNIQUEMENT les informations ci-dessus extraites du site réel
2. L'URL du projet DOIT être: ${websiteUrl}
3. N'invente AUCUNE information
4. Si une info n'est pas dans le contenu ci-dessus, laisse le champ vide
5. Génère une description complète BASÉE sur le contenu markdown ci-dessus
`;
      console.log('Website content scraped successfully');
    } catch (error) {
      console.error('Error fetching website:', error);
      return new Response(
        JSON.stringify({ error: 'Erreur lors du scraping du site web' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Étape 2: Générer les informations du projet avec le contenu scrapé
    const enhancedPrompt = `${prompt}\n\n${webContext}`;

    const systemPrompt = `Tu es un expert en rédaction de portfolios professionnels. Tu DOIS créer du contenu de qualité basé sur le contenu réel fourni.

RÈGLES CRITIQUES - AUCUNE EXCEPTION:
1. Le contenu réel du site web EST FOURNI - tu DOIS l'utiliser
2. N'écris JAMAIS "Information non disponible" - analyse le contenu et génère une vraie description
3. L'URL du projet est TOUJOURS celle fournie dans le contexte
4. Extrait les vraies technologies mentionnées dans le contenu markdown
5. Crée une description COMPLÈTE et STRUCTURÉE basée sur le contenu réel

INSTRUCTIONS pour la description complète :
1. Analyse le contenu markdown fourni pour comprendre le projet
2. Structure en 3-4 paragraphes distincts avec ligne vide entre chaque
3. Chaque paragraphe = 3-4 phrases sur un aspect spécifique
4. Base-toi sur les VRAIES informations du contenu markdown
5. Rends le texte attractif et professionnel

Format pour la description :
Paragraphe 1: Présentation du projet et son objectif principal

Paragraphe 2: Fonctionnalités clés et technologies utilisées

Paragraphe 3: Valeur ajoutée et bénéfices pour les utilisateurs

Paragraphe 4 (optionnel): Résultats ou impact du projet

IMPORTANT pour le titre :
- Crée un titre SEO-optimisé basé sur le contenu (ex: "Neuralia - Solutions IA & Data Science sur mesure")
- Inclus des mots-clés pertinents pour le référencement
- Maximum 60 caractères

Catégories: web-application, website, e-commerce, mobile, ai, other
Technologies: Extrais TOUTES les technologies mentionnées dans le markdown`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: enhancedPrompt }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'generate_project',
              description: 'Generate structured project information',
              parameters: {
                type: 'object',
                properties: {
                  title: { 
                    type: 'string',
                    description: 'SEO-optimized project title with keywords, max 60 chars (ex: "Neuralia - Solutions IA & Data Science")'
                  },
                  slug: { 
                    type: 'string',
                    description: 'URL-friendly slug (lowercase, hyphens)'
                  },
                  short_description: { 
                    type: 'string',
                    description: 'Brief description (1-2 sentences)'
                  },
                  description: { 
                    type: 'string',
                    description: 'Full description in 3-4 well-separated paragraphs with line breaks between each'
                  },
                  category: { 
                    type: 'string',
                    enum: ['web-application', 'website', 'e-commerce', 'mobile', 'ai', 'other'],
                    description: 'Project category'
                  },
                  technologies: { 
                    type: 'array',
                    items: { type: 'string' },
                    description: 'List of relevant technologies'
                  },
                  project_url: {
                    type: 'string',
                    description: 'The actual website URL from the context (MANDATORY - always extract from provided URL)'
                  },
                  client_name: {
                    type: 'string',
                    description: 'Client or company name if identifiable, empty string otherwise'
                  },
                  image_prompt: {
                    type: 'string',
                    description: 'A detailed prompt to generate a professional hero image for this project (describe visuals, colors, style)'
                  }
                },
                required: ['title', 'slug', 'short_description', 'description', 'category', 'technologies', 'project_url', 'client_name', 'image_prompt'],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: 'function', function: { name: 'generate_project' } }
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI API error:', aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Limite de requêtes atteinte. Veuillez réessayer plus tard.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Crédits insuffisants. Veuillez ajouter des crédits à votre workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ error: 'AI service error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    console.log('AI response received');

    // Extract the tool call result
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || !toolCall.function?.arguments) {
      console.error('No tool call in response:', JSON.stringify(aiData));
      return new Response(
        JSON.stringify({ error: 'Invalid AI response format' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const projectData = JSON.parse(toolCall.function.arguments);
    console.log('Generated project data:', projectData);

    // Étape 3: Générer l'image de couverture avec le bon modèle
    let featuredImage = '';
    if (projectData.image_prompt) {
      console.log('Generating cover image with prompt:', projectData.image_prompt);
      
      try {
        const imageResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image-preview',
            messages: [
              { 
                role: 'user', 
                content: `Create a professional, modern hero image for a web project portfolio. Style: Clean, corporate, high-quality, 16:9 aspect ratio. ${projectData.image_prompt}` 
              }
            ],
            modalities: ['image', 'text']
          }),
        });

        if (imageResponse.ok) {
          const imageData = await imageResponse.json();
          const generatedImage = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          if (generatedImage) {
            featuredImage = generatedImage;
            console.log('Cover image generated successfully');
          }
        }
      } catch (error) {
        console.error('Image generation failed:', error);
      }
    }

    // Ajouter l'image générée aux données du projet
    const finalProjectData = {
      ...projectData,
      featured_image: featuredImage || projectData.featured_image || ''
    };

    console.log('Final project data ready with image');

    return new Response(
      JSON.stringify({ projectData: finalProjectData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-project function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
