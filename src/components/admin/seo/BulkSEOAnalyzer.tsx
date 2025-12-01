import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface PageScore {
  page_path: string;
  title: string;
  description: string;
  keywords: string;
  score: number;
  status: "excellent" | "good" | "warning" | "critical";
}

export const BulkSEOAnalyzer = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const { data: seoSettings, refetch } = useQuery({
    queryKey: ["seo-bulk-analysis"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("*")
        .order("page_path");
      if (error) throw error;
      return data;
    },
  });

  const { data: cityPages } = useQuery({
    queryKey: ["city-pages-seo"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("city_pages")
        .select("slug, nom, meta_title, meta_description, contenu")
        .eq("statut", "published");
      if (error) throw error;
      return data;
    },
  });

  const calculateScore = (title: string, description: string, keywords: string) => {
    let score = 0;
    
    // Titre (40 points)
    if (title && title.length >= 30 && title.length <= 60) score += 40;
    else if (title) score += 20;
    
    // Description (40 points)
    if (description && description.length >= 120 && description.length <= 160) score += 40;
    else if (description) score += 20;
    
    // Mots-clés (20 points)
    if (keywords) score += 20;
    
    return score;
  };

  const getStatus = (score: number): "excellent" | "good" | "warning" | "critical" => {
    if (score >= 80) return "excellent";
    if (score >= 60) return "good";
    if (score >= 40) return "warning";
    return "critical";
  };

  const analyzeAllPages = async () => {
    setIsAnalyzing(true);
    try {
      await refetch();
      toast.success("Analyse terminée");
    } catch (error) {
      toast.error("Erreur lors de l'analyse");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const allPages: PageScore[] = [
    ...(seoSettings || []).map(page => ({
      page_path: page.page_path,
      title: page.title || "",
      description: page.description || "",
      keywords: page.keywords || "",
      score: calculateScore(page.title || "", page.description || "", page.keywords || ""),
      status: getStatus(calculateScore(page.title || "", page.description || "", page.keywords || ""))
    })),
    ...(cityPages || []).map(city => ({
      page_path: `/agence-web-${city.slug}`,
      title: city.meta_title || "",
      description: city.meta_description || "",
      keywords: "",
      score: calculateScore(city.meta_title || "", city.meta_description || "", ""),
      status: getStatus(calculateScore(city.meta_title || "", city.meta_description || "", ""))
    }))
  ];

  const averageScore = allPages.length > 0
    ? Math.round(allPages.reduce((acc, page) => acc + page.score, 0) / allPages.length)
    : 0;

  const excellentPages = allPages.filter(p => p.status === "excellent").length;
  const goodPages = allPages.filter(p => p.status === "good").length;
  const warningPages = allPages.filter(p => p.status === "warning").length;
  const criticalPages = allPages.filter(p => p.status === "critical").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "excellent":
        return <Badge className="bg-primary">Excellent</Badge>;
      case "good":
        return <Badge variant="secondary">Bon</Badge>;
      case "warning":
        return <Badge className="bg-yellow-500">À améliorer</Badge>;
      case "critical":
        return <Badge variant="destructive">Critique</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analyse SEO globale</h2>
          <p className="text-muted-foreground">Vue d'ensemble du référencement de toutes vos pages</p>
        </div>
        <Button onClick={analyzeAllPages} disabled={isAnalyzing}>
          <RefreshCw className={`w-4 h-4 mr-2 ${isAnalyzing ? "animate-spin" : ""}`} />
          {isAnalyzing ? "Analyse en cours..." : "Actualiser l'analyse"}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Score moyen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{averageScore}%</div>
            <Progress value={averageScore} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Excellent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{excellentPages}</div>
            <p className="text-xs text-muted-foreground mt-1">Score ≥ 80%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-secondary" />
              Bon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{goodPages}</div>
            <p className="text-xs text-muted-foreground mt-1">Score 60-79%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              À améliorer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-500">{warningPages}</div>
            <p className="text-xs text-muted-foreground mt-1">Score 40-59%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Critique
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{criticalPages}</div>
            <p className="text-xs text-muted-foreground mt-1">Score &lt; 40%</p>
          </CardContent>
        </Card>
      </div>

      {/* Pages Table */}
      <Card>
        <CardHeader>
          <CardTitle>Toutes les pages analysées</CardTitle>
          <CardDescription>
            {allPages.length} pages au total ({seoSettings?.length || 0} pages standards + {cityPages?.length || 0} villes)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {allPages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Aucune page à analyser
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Page</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allPages
                  .sort((a, b) => a.score - b.score) // Trier par score (priorité aux pages faibles)
                  .map((page, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-mono text-sm">{page.page_path}</TableCell>
                      <TableCell className="max-w-xs truncate">{page.title || "-"}</TableCell>
                      <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                        {page.description || "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={page.score} className="h-2 w-16" />
                          <span className="text-sm font-medium">{page.score}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(page.status)}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
