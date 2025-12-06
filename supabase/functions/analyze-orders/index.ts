import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Input validation
function validateRequest(data: unknown): { valid: boolean; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const req = data as Record<string, unknown>;

  // Validate orders array
  if (!Array.isArray(req.orders)) {
    return { valid: false, error: 'orders must be an array' };
  }

  if (req.orders.length > 1000) {
    return { valid: false, error: 'Too many orders (max 1000)' };
  }

  // Validate each order has required fields
  for (const order of req.orders) {
    if (!order || typeof order !== 'object') {
      return { valid: false, error: 'Invalid order format' };
    }
    
    if (typeof order.id !== 'string' || order.id.length > 100) {
      return { valid: false, error: 'Invalid order id' };
    }
  }

  // Validate period
  const validPeriods = ['7days', '30days', '90days', '1year'];
  if (typeof req.period !== 'string' || !validPeriods.includes(req.period)) {
    return { valid: false, error: `Invalid period. Must be one of: ${validPeriods.join(', ')}` };
  }

  return { valid: true };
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

    const { orders, period } = rawData as { orders: unknown[]; period: string };
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Service temporairement indisponible" }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const ordersData = JSON.stringify(orders.slice(0, 100), null, 2);
    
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
      const status = response.status;
      console.error(`AI API error: ${status}`);
      
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Service surchargé momentanément" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Erreur du service d'analyse" }),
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
    console.error("Error in analyze-orders:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue lors de l'analyse" }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
