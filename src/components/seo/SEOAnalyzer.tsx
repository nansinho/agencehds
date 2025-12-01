import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";

interface SEOAnalysis {
  score: number;
  checks: {
    title: { passed: boolean; message: string };
    description: { passed: boolean; message: string };
    keywords: { passed: boolean; message: string };
    ogImage: { passed: boolean; message: string };
    canonical: { passed: boolean; message: string };
    titleLength: { passed: boolean; message: string };
    descriptionLength: { passed: boolean; message: string };
  };
}

interface SEOAnalyzerProps {
  seoData: {
    title?: string;
    description?: string;
    keywords?: string;
    og_image?: string;
    canonical_url?: string;
    robots?: string;
  };
}

export const SEOAnalyzer = ({ seoData }: SEOAnalyzerProps) => {
  const analyzeSEO = (): SEOAnalysis => {
    const checks = {
      title: {
        passed: !!seoData.title && seoData.title.length > 0,
        message: seoData.title ? "Titre présent" : "Titre manquant",
      },
      titleLength: {
        passed: !!seoData.title && seoData.title.length >= 30 && seoData.title.length <= 60,
        message: seoData.title
          ? seoData.title.length < 30
            ? `Titre trop court (${seoData.title.length}/30)`
            : seoData.title.length > 60
            ? `Titre trop long (${seoData.title.length}/60)`
            : `Longueur optimale (${seoData.title.length}/60)`
          : "Titre manquant",
      },
      description: {
        passed: !!seoData.description && seoData.description.length > 0,
        message: seoData.description ? "Description présente" : "Description manquante",
      },
      descriptionLength: {
        passed: !!seoData.description && seoData.description.length >= 120 && seoData.description.length <= 160,
        message: seoData.description
          ? seoData.description.length < 120
            ? `Description trop courte (${seoData.description.length}/120)`
            : seoData.description.length > 160
            ? `Description trop longue (${seoData.description.length}/160)`
            : `Longueur optimale (${seoData.description.length}/160)`
          : "Description manquante",
      },
      keywords: {
        passed: !!seoData.keywords && seoData.keywords.split(",").length >= 3,
        message: seoData.keywords
          ? seoData.keywords.split(",").length >= 3
            ? `${seoData.keywords.split(",").length} mots-clés`
            : "Au moins 3 mots-clés recommandés"
          : "Mots-clés manquants",
      },
      ogImage: {
        passed: !!seoData.og_image,
        message: seoData.og_image ? "Image Open Graph configurée" : "Image OG manquante",
      },
      canonical: {
        passed: !!seoData.canonical_url,
        message: seoData.canonical_url ? "URL canonique définie" : "URL canonique recommandée",
      },
    };

    const passedChecks = Object.values(checks).filter((check) => check.passed).length;
    const totalChecks = Object.values(checks).length;
    const score = Math.round((passedChecks / totalChecks) * 100);

    return { score, checks };
  };

  const analysis = analyzeSEO();

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Bon";
    if (score >= 40) return "À améliorer";
    return "Faible";
  };

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Analyse SEO</span>
          <Badge
            variant={analysis.score >= 80 ? "default" : analysis.score >= 60 ? "secondary" : "destructive"}
            className="text-lg px-4 py-1"
          >
            {analysis.score}/100
          </Badge>
        </CardTitle>
        <CardDescription>{getScoreLabel(analysis.score)}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Score global</span>
            <span className={getScoreColor(analysis.score)}>{analysis.score}%</span>
          </div>
          <Progress value={analysis.score} className="h-2" />
        </div>

        <div className="space-y-3 pt-4">
          {Object.entries(analysis.checks).map(([key, check]) => (
            <div key={key} className="flex items-start gap-3">
              {check.passed ? (
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={`text-sm ${check.passed ? "text-green-700" : "text-red-700"}`}>
                  {check.message}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-muted/50 rounded-lg p-4 mt-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Optimisations recommandées:</strong></p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Titre: 30-60 caractères avec mots-clés principaux</li>
                <li>Description: 120-160 caractères, engageante</li>
                <li>Mots-clés: 3-10 mots-clés pertinents</li>
                <li>Image OG: 1200x630px pour réseaux sociaux</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
