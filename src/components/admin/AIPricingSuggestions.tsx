import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Loader2, Zap, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const FEATURES = [
  "Design personnalisé",
  "E-commerce",
  "Blog/Actualités",
  "Multi-langues",
  "SEO avancé",
  "Intégration API",
  "Espace membre",
  "Formulaires avancés",
  "Analytics",
  "Support technique",
];

export const AIPricingSuggestions = () => {
  const [loading, setLoading] = useState(false);
  const [projectType, setProjectType] = useState("");
  const [complexity, setComplexity] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [suggestion, setSuggestion] = useState<any>(null);

  const handleFeatureToggle = (feature: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };

  const handleGenerateSuggestion = async () => {
    if (!projectType || !complexity || selectedFeatures.length === 0) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      // Fetch market data from existing orders
      const { data: orders } = await supabase
        .from("orders")
        .select("setup_price, monthly_price, offer_type, options")
        .limit(50);

      const { data, error } = await supabase.functions.invoke("suggest-pricing", {
        body: {
          projectType,
          features: selectedFeatures,
          complexity,
          marketData: orders || [],
        },
      });

      if (error) throw error;

      setSuggestion(data);
      toast.success("Suggestion générée avec succès !");
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error.message || "Erreur lors de la génération");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Zap className="h-5 w-5 text-primary" />
            Suggestions de prix IA
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Obtenez des recommandations de tarification basées sur le marché
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-type" className="text-foreground">Type de projet</Label>
            <Select value={projectType} onValueChange={setProjectType}>
              <SelectTrigger className="bg-secondary border-border text-foreground">
                <SelectValue placeholder="Sélectionner un type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vitrine">Site vitrine</SelectItem>
                <SelectItem value="ecommerce">E-commerce</SelectItem>
                <SelectItem value="custom">Application sur mesure</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="complexity" className="text-foreground">Complexité</Label>
            <Select value={complexity} onValueChange={setComplexity}>
              <SelectTrigger className="bg-secondary border-border text-foreground">
                <SelectValue placeholder="Sélectionner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simple">Simple</SelectItem>
                <SelectItem value="medium">Moyen</SelectItem>
                <SelectItem value="complex">Complexe</SelectItem>
                <SelectItem value="enterprise">Entreprise</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Fonctionnalités</Label>
            <div className="grid grid-cols-2 gap-3">
              {FEATURES.map((feature) => (
                <div key={feature} className="flex items-center space-x-2">
                  <Checkbox
                    id={feature}
                    checked={selectedFeatures.includes(feature)}
                    onCheckedChange={() => handleFeatureToggle(feature)}
                  />
                  <label
                    htmlFor={feature}
                    className="text-sm text-foreground cursor-pointer"
                  >
                    {feature}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleGenerateSuggestion} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Génération en cours..." : "Générer la suggestion"}
          </Button>
        </CardContent>
      </Card>

      {suggestion && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Prix de mise en place</p>
                  <p className="text-3xl font-bold text-foreground">
                    {suggestion.setupPrice.toLocaleString()}€
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Prix mensuel</p>
                  <p className="text-3xl font-bold text-foreground">
                    {suggestion.monthlyPrice.toLocaleString()}€/mois
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Justification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed">{suggestion.justification}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Position sur le marché</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground capitalize">
                  {suggestion.marketComparison.position}
                </span>
              </div>
              <p className="text-foreground">{suggestion.marketComparison.reasoning}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Options de remise</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {suggestion.discountOptions.map((option: any, idx: number) => (
                  <div key={idx} className="p-3 bg-secondary rounded-lg">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-foreground capitalize">
                        {option.type.replace("-", " ")}
                      </span>
                      <span className="text-primary font-bold">-{option.percentage}%</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground mb-1">Heures estimées</p>
                <p className="text-2xl font-bold text-foreground">{suggestion.estimatedHours}h</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground mb-1">Marge bénéficiaire</p>
                <p className="text-2xl font-bold text-foreground">{suggestion.profitMargin}%</p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};