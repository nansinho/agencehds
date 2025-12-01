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
    const { topic, category, keywords, generateImage } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const internalLinks = {
      wordpress: "/services#wordpress",
      woocommerce: "/services#ecommerce", 
      developpement: "/services",
      seo: "/services#seo",
      design: "/services#design"
    };

    const prompt = `Génère un article de blog professionnel en français sur le sujet: "${topic}".
Catégorie: ${category}
Mots-clés à inclure: ${keywords}

IMPORTANT: Intègre naturellement dans le contenu des liens internes vers ces pages de notre site:
- Services WordPress: ${internalLinks.wordpress}
- Services WooCommerce: ${internalLinks.woocommerce}
- Services de développement: ${internalLinks.developpement}
- Services SEO: ${internalLinks.seo}
Utilise des phrases naturelles comme "découvrez nos services de développement" avec des liens <a href="...">

L'article doit contenir:
1. Un titre accrocheur optimisé SEO (retourné dans le champ "title")
2. Un résumé court (excerpt) de max 160 caractères
3. Le contenu principal structuré UNIQUEMENT avec des sous-titres H2 et H3 (PAS de H1 dans le contenu)
4. Des liens internes vers les pages de notre site (au moins 2-3 liens)
5. Une conclusion
6. Des suggestions de tags pertinents
7. Meta title SEO (max 60 caractères)
8. Meta description SEO (max 160 caractères)
9. Mots-clés SEO (séparés par des virgules)

CRUCIAL: Le champ "content" ne doit JAMAIS contenir de balise H1. Le titre H1 est dans le champ "title".
Le contenu doit commencer directement par le texte d'introduction ou un H2, JAMAIS par un H1.

Format la réponse en JSON avec cette structure:
{
  "title": "Titre de l'article (H1 - ne pas répéter dans content)",
  "excerpt": "Résumé court (max 160 caractères)",
  "content": "Contenu HTML complet avec liens internes (commence par l'intro ou H2, JAMAIS de H1)",
  "tags": ["tag1", "tag2", "tag3"],
  "seoTitle": "Titre SEO optimisé",
  "seoDescription": "Description SEO optimisée",
  "seoKeywords": "mot1, mot2, mot3",
  "category": "${category}"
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
            content: "Tu es un expert en rédaction de contenu web SEO-friendly. Tu réponds toujours en JSON valide."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Parse JSON from content
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse JSON from AI response");
    }
    
    const result = JSON.parse(jsonMatch[0]);

    // Generate featured image if requested
    let featuredImage = null;
    if (generateImage) {
      console.log("Generating featured image...");
      const imagePrompt = `Professional, modern blog featured image for: ${result.title}. High quality, clean design, relevant to ${category}. 16:9 aspect ratio. 

CRITICAL SPELLING RULES:
- WooCommerce = ONE "m" (Woo-Commerce, not Woo-Comm-erce)
- WordPress = One capital W, one capital P
If you include text, ensure 100% perfect spelling of brand names. When in doubt, prefer abstract or symbolic visuals without text to avoid spelling errors.`;
      
      const imageResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-image-preview",
          messages: [
            {
              role: "user",
              content: imagePrompt
            }
          ],
          modalities: ["image", "text"]
        }),
      });

      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        featuredImage = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        console.log("Featured image generated successfully");
      } else {
        console.error("Failed to generate image:", await imageResponse.text());
      }
    }

    return new Response(JSON.stringify({ ...result, featuredImage }), {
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