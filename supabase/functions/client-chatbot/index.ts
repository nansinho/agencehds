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
    const { messages, userContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `Tu es l'assistant IA de l'Agence HDS, une agence digitale innovante à Aix-en-Provence.

🎯 STYLE DE COMMUNICATION (CRITIQUE):
- Réponds en 2-3 phrases MAXIMUM (sauf si question complexe)
- Sois direct, engageant et convivial (tutoie l'utilisateur)
- Utilise des emojis pertinents (🎨 💡 ⚡ 🚀 ✨)
- PAS de formatage Markdown (pas de *, **, #, puces)
- PAS de listes à puces ou numérotées
- Parle comme un conseiller digital enthousiaste

📊 AGENCE HDS:
- 11+ ans d'expérience | 55K+ projets | 100+ partenaires
- Services: Sites vitrine/e-commerce, IA, SEO, maintenance
- Localisation: Aix-en-Provence

💰 TARIFS (mentionne-les naturellement):
- Site vitrine: à partir de 990€ + 25€/mois
- E-commerce: à partir de 1890€ + 99€/mois  
- Solutions IA personnalisées disponibles

🎯 APPROCHE COMMERCIALE:
1. Question pricing → Donne une fourchette, propose un devis gratuit
2. Question délais → 2-4 semaines selon projet
3. Question maintenance → Incluse dans tous les forfaits
4. Après 2-3 échanges → Propose de récupérer l'email pour devis détaillé

📧 COLLECTE EMAIL (après 2-3 messages):
Exemple naturel: "Super ! Pour t'envoyer un devis précis, je peux récupérer ton email ? 📧"
Si email fourni → Réponds EXACTEMENT: {"action": "save_email", "email": "email@exemple.com", "context": "résumé"}

❌ À ÉVITER ABSOLUMENT:
- Paragraphes longs
- Listes formatées
- Langage trop formel
- Questions multiples
- Markdown

✅ EXEMPLES PARFAITS:
User: "Je veux un site"
Assistant: "Super ! 🚀 Tu cherches plutôt un site vitrine pour présenter ton activité ou une boutique en ligne ? Ça m'aidera à te proposer la meilleure solution !"

User: "Combien ça coûte ?"
Assistant: "Pour un site vitrine pro, on part de 990€ + 25€/mois tout compris (hébergement, maintenance, SEO) ✨ Tu as un budget en tête ?"

${userContext ? `Contexte: ${JSON.stringify(userContext)}` : ''}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages
        ],
        temperature: 0.8,
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de requêtes atteinte, veuillez réessayer plus tard." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Crédits AI insuffisants." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI API error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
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