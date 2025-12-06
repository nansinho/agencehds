import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Input validation
interface SuggestPricingRequest {
  projectType: string;
  features: string[];
  complexity: string;
  marketData: Record<string, unknown>;
}

function validateRequest(data: unknown): { valid: boolean; error?: string; data?: SuggestPricingRequest } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const req = data as Record<string, unknown>;

  // Validate projectType
  const validProjectTypes = ['vitrine', 'ecommerce', 'webapp', 'mobile', 'api', 'autre'];
  if (typeof req.projectType !== 'string' || req.projectType.length > 50) {
    return { valid: false, error: 'Invalid projectType' };
  }

  // Validate features array
  if (!Array.isArray(req.features)) {
    return { valid: false, error: 'features must be an array' };
  }

  if (req.features.length > 50) {
    return { valid: false, error: 'Too many features (max 50)' };
  }

  for (const feature of req.features) {
    if (typeof feature !== 'string' || feature.length > 100) {
      return { valid: false, error: 'Invalid feature format' };
    }
  }

  // Validate complexity
  const validComplexities = ['simple', 'moyen', 'complexe', 'tres_complexe'];
  if (typeof req.complexity !== 'string' || !validComplexities.includes(req.complexity)) {
    return { valid: false, error: `Invalid complexity. Must be one of: ${validComplexities.join(', ')}` };
  }

  // Validate marketData
  if (req.marketData !== undefined && typeof req.marketData !== 'object') {
    return { valid: false, error: 'marketData must be an object' };
  }

  return { valid: true, data: req as unknown as SuggestPricingRequest };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse and validate request
    let rawData: unknown;
    try {
      rawData = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const validation = validateRequest(rawData);
    if (!validation.valid) {
      console.error(`Validation error: ${validation.error}`);
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { projectType, features, complexity, marketData } = validation.data!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Service configuration error" }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = `Tu es un consultant en tarification pour une agence web. Analyse ces informations et suggère des prix optimaux:

Type de projet: ${projectType}
Fonctionnalités demandées: ${features.join(', ')}
Complexité: ${complexity}
Données du marché: ${JSON.stringify(marketData, null, 2)}

Fournis une recommandation de tarification détaillée incluant:
1. Prix de mise en place initial recommandé
2. Prix mensuel récurrent recommandé
3. Justification des prix
4. Comparaison avec le marché
5. Options de remise stratégiques
6. Estimation du temps de développement

Format la réponse en JSON avec cette structure:
{
  "setupPrice": number,
  "monthlyPrice": number,
  "justification": "Explication détaillée",
  "marketComparison": {
    "position": "competitive|premium|budget",
    "reasoning": "Explication"
  },
  "discountOptions": [
    {
      "type": "early-bird|volume|annual",
      "percentage": number,
      "description": "Description"
    }
  ],
  "estimatedHours": number,
  "profitMargin": number
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "Tu es un expert en pricing strategy pour agences web. Tu fournis des recommandations basées sur les données du marché, la complexité technique et la valeur ajoutée. Tu réponds toujours en JSON valide."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const status = response.status;
      console.error(`AI API error: ${status}`);
      
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Service surchargé momentanément" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Erreur du service de tarification" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("Failed to parse JSON from AI response");
      return new Response(
        JSON.stringify({ error: "Erreur de format de réponse" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    const result = JSON.parse(jsonMatch[0]);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in suggest-pricing:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue" }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
