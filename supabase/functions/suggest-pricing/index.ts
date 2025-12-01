import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { projectType, features, complexity, marketData } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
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
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse JSON from AI response");
    }
    
    const result = JSON.parse(jsonMatch[0]);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});