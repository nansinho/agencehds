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
    const { orders, period } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const ordersData = JSON.stringify(orders, null, 2);
    
    const prompt = `Analyse ces données de commandes pour la période: ${period}

Données des commandes:
${ordersData}

Fournis une analyse détaillée incluant:
1. Statistiques clés (revenus total, nombre de commandes, panier moyen)
2. Tendances observées
3. Produits/services les plus populaires
4. Recommandations pour optimiser les ventes
5. Prédictions pour le mois prochain

Format la réponse en JSON avec cette structure:
{
  "stats": {
    "totalRevenue": number,
    "totalOrders": number,
    "averageOrder": number,
    "growthRate": number
  },
  "trends": ["tendance 1", "tendance 2"],
  "topProducts": [{"name": "produit", "count": number}],
  "recommendations": ["recommandation 1", "recommandation 2"],
  "predictions": {
    "nextMonthRevenue": number,
    "nextMonthOrders": number,
    "confidence": number
  }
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
            content: "Tu es un analyste de données expert en e-commerce. Tu fournis des analyses précises et actionnables. Tu réponds toujours en JSON valide."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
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