import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, XCircle, AlertTriangle, TrendingUp, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageAudit {
  page_path: string;
  title?: string;
  description?: string;
  keywords?: string;
  score: number;
  issues: Array<{
    severity: "critical" | "warning" | "info";
    message: string;
    recommendation: string;
  }>;
}

export const SEOAudit = () => {
  const { data: seoPages, isLoading } = useQuery({
    queryKey: ["seo-audit"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("*")
        .order("page_path", { ascending: true });
      
      if (error) throw error;
      return data;
    },
  });

  const analyzePages = (): { audits: PageAudit[]; globalScore: number; criticalCount: number; warningCount: number } => {
    if (!seoPages || seoPages.length === 0) {
      return { audits: [], globalScore: 0, criticalCount: 0, warningCount: 0 };
    }

    let totalScore = 0;
    let criticalCount = 0;
    let warningCount = 0;

    const audits = seoPages.map((page): PageAudit => {
      const issues: PageAudit["issues"] = [];
      let pageScore = 100;

      // Vérification du titre
      if (!page.title) {
        issues.push({
          severity: "critical",
          message: "Titre manquant",
          recommendation: "Ajoutez un titre unique de 50-60 caractères incluant vos mots-clés principaux"
        });
        pageScore -= 30;
        criticalCount++;
      } else {
        if (page.title.length < 30) {
          issues.push({
            severity: "warning",
            message: `Titre trop court (${page.title.length} caractères)`,
            recommendation: "Allongez votre titre à 50-60 caractères pour optimiser l'affichage dans Google"
          });
          pageScore -= 15;
          warningCount++;
        } else if (page.title.length > 60) {
          issues.push({
            severity: "warning",
            message: `Titre trop long (${page.title.length} caractères)`,
            recommendation: "Réduisez votre titre à 50-60 caractères pour éviter qu'il soit tronqué dans Google"
          });
          pageScore -= 10;
          warningCount++;
        }
      }

      // Vérification de la description
      if (!page.description) {
        issues.push({
          severity: "critical",
          message: "Description manquante",
          recommendation: "Ajoutez une description engageante de 120-160 caractères qui incite au clic"
        });
        pageScore -= 30;
        criticalCount++;
      } else {
        if (page.description.length < 120) {
          issues.push({
            severity: "warning",
            message: `Description trop courte (${page.description.length} caractères)`,
            recommendation: "Allongez votre description à 120-160 caractères pour mieux expliquer le contenu"
          });
          pageScore -= 15;
          warningCount++;
        } else if (page.description.length > 160) {
          issues.push({
            severity: "warning",
            message: `Description trop longue (${page.description.length} caractères)`,
            recommendation: "Réduisez votre description à 120-160 caractères pour éviter qu'elle soit tronquée"
          });
          pageScore -= 10;
          warningCount++;
        }
      }

      // Vérification des mots-clés
      if (!page.keywords) {
        issues.push({
          severity: "warning",
          message: "Mots-clés manquants",
          recommendation: "Ajoutez 3-5 mots-clés pertinents pour mieux cibler votre audience"
        });
        pageScore -= 10;
        warningCount++;
      } else {
        const keywordCount = page.keywords.split(",").filter(k => k.trim()).length;
        if (keywordCount < 3) {
          issues.push({
            severity: "info",
            message: `Peu de mots-clés (${keywordCount})`,
            recommendation: "Ajoutez 2-3 mots-clés supplémentaires pour élargir votre ciblage"
          });
          pageScore -= 5;
        }
      }

      // Vérification URL canonique
      if (!page.canonical_url) {
        issues.push({
          severity: "info",
          message: "URL canonique non définie",
          recommendation: "Définissez l'URL canonique pour éviter le contenu dupliqué"
        });
        pageScore -= 5;
      }

      // Vérification robots
      if (!page.robots || page.robots === "noindex,nofollow") {
        issues.push({
          severity: "critical",
          message: "Page non indexable",
          recommendation: "Modifiez les paramètres robots en 'index,follow' pour que Google indexe cette page"
        });
        pageScore -= 20;
        criticalCount++;
      }

      pageScore = Math.max(0, pageScore);
      totalScore += pageScore;

      return {
        page_path: page.page_path,
        title: page.title,
        description: page.description,
        keywords: page.keywords,
        score: pageScore,
        issues
      };
    });

    const globalScore = Math.round(totalScore / seoPages.length);

    return { audits, globalScore, criticalCount, warningCount };
  };

  const { audits, globalScore, criticalCount, warningCount } = analyzePages();

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical":
        return <Badge variant="destructive">Critique</Badge>;
      case "warning":
        return <Badge variant="secondary">Attention</Badge>;
      default:
        return <Badge variant="outline">Info</Badge>;
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-12">Analyse en cours...</div>;
  }

  if (!seoPages || seoPages.length === 0) {
    return (
      <Alert>
        <FileText className="h-4 w-4" />
        <AlertDescription>
          Aucune page configurée. Commencez par ajouter des pages dans l'onglet "Configuration SEO" pour lancer l'audit.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Audit SEO Automatique</h2>
        <p className="text-muted-foreground">
          Analyse complète de vos pages avec recommandations prioritaires
        </p>
      </div>

      {/* Score global */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Score SEO Global
            </span>
            <Badge
              variant={globalScore >= 80 ? "default" : globalScore >= 60 ? "secondary" : "destructive"}
              className="text-2xl px-6 py-2"
            >
              {globalScore}/100
            </Badge>
          </CardTitle>
          <CardDescription>
            Basé sur l'analyse de {seoPages.length} page{seoPages.length > 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={globalScore} className="h-3 mb-4" />
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-background rounded-lg p-4 border">
              <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
              <div className="text-sm text-muted-foreground">Problèmes critiques</div>
            </div>
            <div className="bg-background rounded-lg p-4 border">
              <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
              <div className="text-sm text-muted-foreground">Avertissements</div>
            </div>
            <div className="bg-background rounded-lg p-4 border">
              <div className="text-2xl font-bold text-green-600">
                {audits.filter(a => a.issues.length === 0).length}
              </div>
              <div className="text-sm text-muted-foreground">Pages optimales</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Problèmes prioritaires */}
      {criticalCount > 0 && (
        <Card className="border-red-200 bg-red-50/50 dark:bg-red-950/20 dark:border-red-900">
          <CardHeader>
            <CardTitle className="text-red-700 dark:text-red-400 flex items-center gap-2">
              <XCircle className="w-5 h-5" />
              Problèmes Critiques à Corriger
            </CardTitle>
            <CardDescription>Ces problèmes empêchent Google de référencer correctement vos pages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {audits.map((audit) =>
                audit.issues
                  .filter((issue) => issue.severity === "critical")
                  .map((issue, idx) => (
                    <div key={`${audit.page_path}-${idx}`} className="bg-background rounded-lg p-4 border border-red-200">
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(issue.severity)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                              {audit.page_path}
                            </code>
                            {getSeverityBadge(issue.severity)}
                          </div>
                          <p className="font-semibold text-sm mb-1">{issue.message}</p>
                          <p className="text-sm text-muted-foreground">{issue.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Détails par page */}
      <Card>
        <CardHeader>
          <CardTitle>Analyse Détaillée par Page</CardTitle>
          <CardDescription>Cliquez sur une page pour voir les recommandations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {audits.map((audit) => (
              <div key={audit.page_path} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <code className="text-sm font-mono bg-muted px-3 py-1 rounded">
                      {audit.page_path}
                    </code>
                    <Badge
                      variant={audit.score >= 80 ? "default" : audit.score >= 60 ? "secondary" : "destructive"}
                    >
                      {audit.score}/100
                    </Badge>
                  </div>
                </div>

                {audit.issues.length > 0 ? (
                  <div className="space-y-2 mt-3 pl-4 border-l-2 border-muted">
                    {audit.issues.map((issue, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        {getSeverityIcon(issue.severity)}
                        <div className="flex-1 text-sm">
                          <p className="font-medium">{issue.message}</p>
                          <p className="text-muted-foreground text-xs mt-1">
                            💡 {issue.recommendation}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-green-600 text-sm mt-3">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Cette page est bien optimisée !</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Conseils généraux */}
      <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-900">
        <CardHeader>
          <CardTitle className="text-blue-700 dark:text-blue-400">Bonnes Pratiques SEO</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>Titres uniques :</strong> Chaque page doit avoir un titre différent et descriptif</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>Descriptions engageantes :</strong> Rédigez des descriptions qui donnent envie de cliquer</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>Mots-clés pertinents :</strong> Utilisez des termes que vos clients recherchent réellement</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>Contenu de qualité :</strong> Le SEO technique ne suffit pas, votre contenu doit être utile</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
