import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Sparkles, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import DOMPurify from "dompurify";

const QUICK_TOPICS = [
  { title: "Sites Web IA - Nouvelles Technologies", category: "developpement", keywords: "intelligence artificielle, site web, automation, chatbot" },
  { title: "WordPress 2025 - Nouveautés et Tendances", category: "wordpress", keywords: "wordpress, cms, mise à jour, gutenberg, performance" },
  { title: "WooCommerce - Guide Optimisation E-commerce", category: "woocommerce", keywords: "woocommerce, e-commerce, conversion, SEO, performance" },
  { title: "IA et Développement Web - Révolution 2025", category: "developpement", keywords: "ia, développement web, automation, productivité" },
  { title: "WordPress vs Solutions sur Mesure", category: "wordpress", keywords: "wordpress, développement custom, cms, comparaison" },
  { title: "SEO E-commerce avec WooCommerce", category: "woocommerce", keywords: "seo, woocommerce, référencement, google, conversion" },
];

export const AIContentGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState("");
  const [keywords, setKeywords] = useState("");
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (generatedContent && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [generatedContent]);

  const handleGenerate = async (quickTopic?: typeof QUICK_TOPICS[0]) => {
    const selectedTopic = quickTopic?.title || topic;
    const selectedCategory = quickTopic?.category || category;
    const selectedKeywords = quickTopic?.keywords || keywords;

    if (!selectedTopic || !selectedCategory) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-blog-content", {
        body: { 
          topic: selectedTopic, 
          category: selectedCategory, 
          keywords: selectedKeywords,
          generateImage: true 
        },
      });

      if (error) throw error;

      setGeneratedContent(data);
      toast.success("Contenu et image générés avec succès !");
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error.message || "Erreur lors de la génération");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToBlog = async () => {
    if (!generatedContent || saving) return;

    setSaving(true);
    try {
      const slug = generatedContent.title
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const { error } = await supabase.from("blog_posts").insert({
        title: generatedContent.title,
        slug: `${slug}-${Date.now()}`,
        excerpt: generatedContent.excerpt,
        content: generatedContent.content,
        category: generatedContent.category,
        tags: generatedContent.tags,
        featured_image: generatedContent.featuredImage,
        seo_title: generatedContent.seoTitle,
        seo_description: generatedContent.seoDescription,
        seo_keywords: generatedContent.seoKeywords,
        status: "draft",
      });

      if (error) throw error;

      toast.success("✅ Article enregistré en brouillon ! Consultez l'onglet Blog.");
      setGeneratedContent(null);
      setTopic("");
      setKeywords("");
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="h-5 w-5 text-primary" />
            Générateur de contenu IA
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Créez du contenu de blog optimisé SEO avec image générée automatiquement
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-foreground font-semibold">Génération rapide</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {QUICK_TOPICS.map((quickTopic, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  onClick={() => handleGenerate(quickTopic)}
                  disabled={loading}
                  className="justify-start h-auto py-3 text-left"
                >
                  <Zap className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="text-xs">{quickTopic.title}</span>
                </Button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Ou personnalisé</span>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="topic" className="text-foreground">Sujet de l'article</Label>
            <Input
              id="topic"
              placeholder="Ex: Les dernières tendances en développement web"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="bg-secondary border-border text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-foreground">Catégorie</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="bg-secondary border-border text-foreground">
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wordpress">WordPress</SelectItem>
                <SelectItem value="woocommerce">WooCommerce</SelectItem>
                <SelectItem value="developpement">Développement</SelectItem>
                <SelectItem value="seo">SEO</SelectItem>
                <SelectItem value="design">Design</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="keywords" className="text-foreground">
              Mots-clés (séparés par des virgules)
            </Label>
            <Input
              id="keywords"
              placeholder="wordpress, plugin, optimisation"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="bg-secondary border-border text-foreground"
            />
          </div>

          <Button onClick={() => handleGenerate()} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Génération en cours (contenu + image)..." : "Générer le contenu avec image"}
          </Button>
        </CardContent>
      </Card>

      {generatedContent && (
        <Card ref={contentRef} className="bg-card border-border animate-in fade-in-0 slide-in-from-top-4 duration-700">
          <CardHeader className="space-y-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-6 w-6 text-primary animate-pulse mt-1 flex-shrink-0" />
              <div className="flex-1">
                <CardTitle className="text-foreground text-2xl font-bold leading-tight">
                  {generatedContent.title}
                </CardTitle>
                <CardDescription className="text-muted-foreground text-base mt-3 leading-relaxed">
                  {generatedContent.excerpt}
                </CardDescription>
              </div>
            </div>

            {generatedContent.featuredImage && (
              <div className="rounded-xl overflow-hidden border-2 border-primary/20 shadow-2xl">
                <img 
                  src={generatedContent.featuredImage} 
                  alt={generatedContent.title}
                  className="w-full h-[450px] object-cover"
                  style={{ imageRendering: 'crisp-edges' }}
                />
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid gap-3 p-5 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 rounded-xl border border-primary/30">
              <div className="flex items-center gap-2 mb-2">
                <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="font-bold text-base text-foreground">Optimisation SEO</h3>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-start gap-2">
                  <span className="text-xs font-semibold text-primary mt-0.5">TITRE:</span>
                  <span className="text-sm text-foreground flex-1">{generatedContent.seoTitle}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xs font-semibold text-primary mt-0.5">META:</span>
                  <span className="text-sm text-muted-foreground flex-1">{generatedContent.seoDescription}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xs font-semibold text-primary mt-0.5">MOTS-CLÉS:</span>
                  <span className="text-sm text-muted-foreground flex-1">{generatedContent.seoKeywords}</span>
                </div>
              </div>
            </div>
            
            <div 
              className="article-content space-y-4"
              dangerouslySetInnerHTML={{ 
                __html: DOMPurify.sanitize(generatedContent.content) 
              }}
              style={{
                '--tw-prose-body': 'hsl(var(--muted-foreground))',
                '--tw-prose-headings': 'hsl(var(--foreground))',
                '--tw-prose-links': 'hsl(var(--primary))',
                '--tw-prose-bold': 'hsl(var(--foreground))',
              } as React.CSSProperties}
            />
            
            <div className="flex flex-wrap gap-2.5 pt-6 border-t-2 border-border/50">
              {generatedContent.tags?.map((tag: string) => (
                <span
                  key={tag}
                  className="group relative px-4 py-2.5 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-lg text-sm font-bold uppercase tracking-wide border border-primary/30 hover:from-primary hover:to-primary/80 hover:text-primary-foreground hover:scale-105 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg"
                >
                  <span className="relative z-10">#{tag}</span>
                </span>
              ))}
            </div>

            <Button 
              onClick={handleSaveToBlog} 
              disabled={saving}
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-lg py-6 shadow-lg hover:shadow-xl transition-all duration-200"
              size="lg"
            >
              {saving && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              {saving ? "💾 Enregistrement en cours..." : "✅ Enregistrer cet article en brouillon"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};