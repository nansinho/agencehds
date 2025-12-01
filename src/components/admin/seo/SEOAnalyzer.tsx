import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, AlertCircle, Lightbulb } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SEOAnalysis {
  score: number;
  checks: SEOCheck[];
  suggestions: string[];
}

interface SEOCheck {
  id: string;
  name: string;
  status: "pass" | "fail" | "warning";
  message: string;
  impact: "critical" | "important" | "minor";
}

interface SEOAnalyzerProps {
  title: string;
  description: string;
  content?: string;
  keywords?: string;
  url: string;
}

export const SEOAnalyzer = ({ title, description, content = "", keywords = "", url }: SEOAnalyzerProps) => {
  
  const analyzeContent = (): SEOAnalysis => {
    const checks: SEOCheck[] = [];
    let score = 0;
    const suggestions: string[] = [];

    // 1. Analyse du titre (30 points max)
    if (title.length === 0) {
      checks.push({
        id: "title-exists",
        name: "Titre présent",
        status: "fail",
        message: "Le titre est manquant",
        impact: "critical"
      });
      suggestions.push("Ajoutez un titre SEO optimisé pour votre page");
    } else if (title.length < 30) {
      checks.push({
        id: "title-length-min",
        name: "Longueur minimale du titre",
        status: "warning",
        message: `Titre trop court (${title.length}/30 caractères)`,
        impact: "important"
      });
      score += 15;
      suggestions.push("Allongez votre titre pour atteindre 30-60 caractères");
    } else if (title.length > 60) {
      checks.push({
        id: "title-length-max",
        name: "Longueur maximale du titre",
        status: "warning",
        message: `Titre trop long (${title.length}/60 caractères), il sera tronqué`,
        impact: "important"
      });
      score += 15;
      suggestions.push("Réduisez votre titre à 60 caractères maximum");
    } else {
      checks.push({
        id: "title-length",
        name: "Longueur du titre",
        status: "pass",
        message: `Parfait : ${title.length} caractères`,
        impact: "critical"
      });
      score += 30;
    }

    // 2. Analyse de la description (30 points max)
    if (description.length === 0) {
      checks.push({
        id: "desc-exists",
        name: "Description présente",
        status: "fail",
        message: "La meta description est manquante",
        impact: "critical"
      });
      suggestions.push("Ajoutez une meta description pour améliorer le CTR");
    } else if (description.length < 120) {
      checks.push({
        id: "desc-length-min",
        name: "Longueur minimale description",
        status: "warning",
        message: `Description trop courte (${description.length}/120 caractères)`,
        impact: "important"
      });
      score += 15;
      suggestions.push("Allongez votre description pour atteindre 120-160 caractères");
    } else if (description.length > 160) {
      checks.push({
        id: "desc-length-max",
        name: "Longueur maximale description",
        status: "warning",
        message: `Description trop longue (${description.length}/160 caractères)`,
        impact: "important"
      });
      score += 15;
      suggestions.push("Réduisez votre description à 160 caractères maximum");
    } else {
      checks.push({
        id: "desc-length",
        name: "Longueur de la description",
        status: "pass",
        message: `Parfait : ${description.length} caractères`,
        impact: "critical"
      });
      score += 30;
    }

    // 3. Mots-clés dans le titre (10 points)
    const keywordsList = keywords.split(",").map(k => k.trim().toLowerCase()).filter(k => k);
    if (keywordsList.length > 0) {
      const titleLower = title.toLowerCase();
      const keywordsInTitle = keywordsList.filter(k => titleLower.includes(k));
      
      if (keywordsInTitle.length > 0) {
        checks.push({
          id: "keywords-in-title",
          name: "Mots-clés dans le titre",
          status: "pass",
          message: `${keywordsInTitle.length} mot(s)-clé(s) présent(s)`,
          impact: "important"
        });
        score += 10;
      } else {
        checks.push({
          id: "keywords-in-title",
          name: "Mots-clés dans le titre",
          status: "fail",
          message: "Aucun mot-clé trouvé dans le titre",
          impact: "important"
        });
        suggestions.push("Incluez vos mots-clés principaux dans le titre");
      }
    }

    // 4. Mots-clés dans la description (10 points)
    if (keywordsList.length > 0) {
      const descLower = description.toLowerCase();
      const keywordsInDesc = keywordsList.filter(k => descLower.includes(k));
      
      if (keywordsInDesc.length > 0) {
        checks.push({
          id: "keywords-in-desc",
          name: "Mots-clés dans la description",
          status: "pass",
          message: `${keywordsInDesc.length} mot(s)-clé(s) présent(s)`,
          impact: "important"
        });
        score += 10;
      } else {
        checks.push({
          id: "keywords-in-desc",
          name: "Mots-clés dans la description",
          status: "warning",
          message: "Aucun mot-clé trouvé dans la description",
          impact: "minor"
        });
        suggestions.push("Incluez vos mots-clés dans la meta description");
      }
    }

    // 5. Analyse du contenu (20 points)
    if (content) {
      const wordCount = content.split(/\s+/).filter(w => w).length;
      
      if (wordCount === 0) {
        checks.push({
          id: "content-exists",
          name: "Contenu présent",
          status: "fail",
          message: "Aucun contenu détecté",
          impact: "critical"
        });
        suggestions.push("Ajoutez du contenu riche et pertinent");
      } else if (wordCount < 300) {
        checks.push({
          id: "content-length",
          name: "Longueur du contenu",
          status: "warning",
          message: `Contenu court (${wordCount} mots), visez 300+ mots`,
          impact: "important"
        });
        score += 10;
        suggestions.push("Enrichissez votre contenu pour améliorer le référencement");
      } else {
        checks.push({
          id: "content-length",
          name: "Longueur du contenu",
          status: "pass",
          message: `Bon contenu : ${wordCount} mots`,
          impact: "important"
        });
        score += 20;
      }

      // Check H1
      const h1Match = content.match(/<h1[^>]*>(.*?)<\/h1>/i);
      if (h1Match) {
        checks.push({
          id: "h1-present",
          name: "Titre H1 présent",
          status: "pass",
          message: "Un titre H1 est présent",
          impact: "important"
        });
      } else {
        checks.push({
          id: "h1-present",
          name: "Titre H1 présent",
          status: "warning",
          message: "Aucun titre H1 détecté",
          impact: "important"
        });
        suggestions.push("Ajoutez un titre H1 unique à votre page");
      }

      // Check liens internes
      const internalLinks = (content.match(/href="\/[^"]*"/g) || []).length;
      if (internalLinks > 0) {
        checks.push({
          id: "internal-links",
          name: "Liens internes",
          status: "pass",
          message: `${internalLinks} lien(s) interne(s) trouvé(s)`,
          impact: "minor"
        });
      } else {
        checks.push({
          id: "internal-links",
          name: "Liens internes",
          status: "warning",
          message: "Aucun lien interne trouvé",
          impact: "minor"
        });
        suggestions.push("Ajoutez des liens internes vers d'autres pages");
      }

      // Check images avec alt
      const images = content.match(/<img[^>]*>/gi) || [];
      const imagesWithAlt = images.filter(img => /alt="[^"]+"/i.test(img)).length;
      const totalImages = images.length;
      
      if (totalImages > 0) {
        if (imagesWithAlt === totalImages) {
          checks.push({
            id: "images-alt",
            name: "Texte alternatif des images",
            status: "pass",
            message: `Toutes les images ont un attribut alt (${imagesWithAlt}/${totalImages})`,
            impact: "important"
          });
        } else {
          checks.push({
            id: "images-alt",
            name: "Texte alternatif des images",
            status: "warning",
            message: `Seulement ${imagesWithAlt}/${totalImages} images ont un attribut alt`,
            impact: "important"
          });
          suggestions.push("Ajoutez des attributs alt à toutes vos images");
        }
      }
    }

    // 6. URL optimisée (10 points bonus)
    const urlLower = url.toLowerCase();
    const hasKeywordsInUrl = keywordsList.some(k => urlLower.includes(k));
    
    if (hasKeywordsInUrl) {
      checks.push({
        id: "url-keywords",
        name: "Mots-clés dans l'URL",
        status: "pass",
        message: "L'URL contient des mots-clés pertinents",
        impact: "minor"
      });
      score += 10;
    } else if (keywordsList.length > 0) {
      checks.push({
        id: "url-keywords",
        name: "Mots-clés dans l'URL",
        status: "warning",
        message: "L'URL ne contient pas de mots-clés",
        impact: "minor"
      });
      suggestions.push("Optimisez votre URL avec des mots-clés pertinents");
    }

    return { score: Math.min(score, 100), checks, suggestions };
  };

  const analysis = analyzeContent();

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-primary";
    if (score >= 60) return "text-yellow-500";
    return "text-destructive";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 80) return "Très bon";
    if (score >= 70) return "Bon";
    if (score >= 60) return "Moyen";
    if (score >= 40) return "Faible";
    return "Très faible";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle2 className="h-4 w-4 text-primary" />;
      case "fail":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case "critical":
        return <Badge variant="destructive" className="text-xs">Critique</Badge>;
      case "important":
        return <Badge variant="secondary" className="text-xs">Important</Badge>;
      case "minor":
        return <Badge variant="outline" className="text-xs">Mineur</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Score Global */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Analyse SEO</span>
            <div className="flex items-center gap-2">
              <span className={`text-3xl font-bold ${getScoreColor(analysis.score)}`}>
                {analysis.score}
              </span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
          </CardTitle>
          <CardDescription>{getScoreLabel(analysis.score)}</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={analysis.score} className="h-3" />
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span>
              {analysis.checks.filter(c => c.status === "pass").length} / {analysis.checks.length} vérifications réussies
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Vérifications détaillées */}
      <Card>
        <CardHeader>
          <CardTitle>Vérifications détaillées</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.checks.map((check) => (
              <div key={check.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                <div className="mt-0.5">{getStatusIcon(check.status)}</div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{check.name}</span>
                    {getImpactBadge(check.impact)}
                  </div>
                  <p className="text-sm text-muted-foreground">{check.message}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <Alert>
          <Lightbulb className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium mb-2">Suggestions d'amélioration</div>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {analysis.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
