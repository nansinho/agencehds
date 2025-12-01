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
    const { project } = await req.json();

    if (!project) {
      return new Response(
        JSON.stringify({ error: 'Project data is required' }),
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

    console.log('Reviewing project:', project.title);

    const systemPrompt = `Tu es un expert en portfolio et en rédaction web professionnelle. 
Ton rôle est d'analyser des projets de portfolio et de suggérer des améliorations concrètes et actionnables.

Analyse le projet fourni et identifie :
1. Les faiblesses dans la description (manque de structure, contenu trop dense, informations manquantes)
2. Les technologies manquantes ou mal identifiées
3. Les opportunités d'amélioration de la présentation
4. Les informations complémentaires qui rendraient le projet plus attractif

Pour chaque amélioration, fournis :
- Une explication claire du problème
- Une suggestion de correction concrète
- La priorité (haute/moyenne/basse)`;

    const projectContext = `
PROJET À ANALYSER :
Titre: ${project.title}
Catégorie: ${project.category}
Client: ${project.client_name || 'Non spécifié'}
URL: ${project.project_url || 'Non spécifiée'}

Description courte:
${project.short_description || 'Aucune'}

Description complète:
${project.description || 'Aucune'}

Technologies actuelles:
${Array.isArray(project.technologies) ? project.technologies.join(', ') : 'Aucune'}

Statut: ${project.status}
`;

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
          { role: 'user', content: projectContext }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'review_project',
              description: 'Provide structured improvement suggestions for a portfolio project',
              parameters: {
                type: 'object',
                properties: {
                  overall_score: {
                    type: 'number',
                    description: 'Overall quality score from 0 to 10',
                    minimum: 0,
                    maximum: 10
                  },
                  strengths: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'List of current strengths (2-3 items)'
                  },
                  improvements: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        category: {
                          type: 'string',
                          enum: ['description', 'technologies', 'structure', 'seo', 'content', 'other'],
                          description: 'Category of improvement'
                        },
                        priority: {
                          type: 'string',
                          enum: ['high', 'medium', 'low'],
                          description: 'Priority level'
                        },
                        issue: {
                          type: 'string',
                          description: 'Clear description of the problem'
                        },
                        suggestion: {
                          type: 'string',
                          description: 'Concrete improvement suggestion'
                        }
                      },
                      required: ['category', 'priority', 'issue', 'suggestion']
                    },
                    description: 'List of improvement suggestions (3-6 items)'
                  },
                  improved_description: {
                    type: 'string',
                    description: 'An improved version of the full description with better structure and content'
                  },
                  suggested_technologies: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Additional technologies that should be added based on project description'
                  },
                  improved_short_description: {
                    type: 'string',
                    description: 'An improved version of the short description that is more engaging'
                  }
                },
                required: ['overall_score', 'strengths', 'improvements', 'improved_description', 'suggested_technologies', 'improved_short_description'],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: 'function', function: { name: 'review_project' } }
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
    console.log('AI review completed');

    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || !toolCall.function?.arguments) {
      console.error('No tool call in response:', JSON.stringify(aiData));
      return new Response(
        JSON.stringify({ error: 'Invalid AI response format' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const reviewData = JSON.parse(toolCall.function.arguments);
    console.log('Review data generated:', reviewData);

    return new Response(
      JSON.stringify({ review: reviewData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in review-project function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
