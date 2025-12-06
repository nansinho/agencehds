import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (20 requests per minute per IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (record && now > record.resetTime) {
    rateLimitMap.delete(ip);
  }

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }

  record.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX - record.count };
}

// Input validation
interface ChatMessage {
  role: string;
  content: string;
}

function validateRequest(data: unknown): { valid: boolean; error?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const req = data as Record<string, unknown>;

  // Validate messages array
  if (!Array.isArray(req.messages)) {
    return { valid: false, error: 'messages must be an array' };
  }

  if (req.messages.length === 0) {
    return { valid: false, error: 'messages cannot be empty' };
  }

  if (req.messages.length > 50) {
    return { valid: false, error: 'Too many messages (max 50)' };
  }

  // Validate each message
  for (const msg of req.messages) {
    if (!msg || typeof msg !== 'object') {
      return { valid: false, error: 'Invalid message format' };
    }
    
    if (!['user', 'assistant', 'system'].includes(msg.role)) {
      return { valid: false, error: 'Invalid message role' };
    }
    
    if (typeof msg.content !== 'string') {
      return { valid: false, error: 'Message content must be a string' };
    }
    
    if (msg.content.length > 4000) {
      return { valid: false, error: 'Message content too long (max 4000 characters)' };
    }
  }

  return { valid: true };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Rate limiting based on IP
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    const rateLimitCheck = checkRateLimit(clientIP);
    
    if (!rateLimitCheck.allowed) {
      console.warn(`Rate limit exceeded for IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ error: "Trop de messages. Veuillez patienter une minute." }),
        {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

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

    const { messages, userContext } = rawData as { messages: ChatMessage[]; userContext?: unknown };
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "Service temporairement indisponible" }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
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
      const status = response.status;
      console.error(`AI API error: ${status}`);
      
      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de requêtes atteinte, veuillez réessayer plus tard." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({ error: "Service temporairement indisponible." }),
          { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Erreur du service" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Error in client-chatbot:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue" }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
