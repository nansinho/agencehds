import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, TrendingUp, DollarSign, ShoppingCart, ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const AIOrderAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState("month");
  const [analysis, setAnalysis] = useState<any>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      // Fetch orders from database
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (ordersError) throw ordersError;

      const { data, error } = await supabase.functions.invoke("analyze-orders", {
        body: { orders, period },
      });

      if (error) throw error;

      setAnalysis(data);
      toast.success("Analyse générée avec succès !");
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error.message || "Erreur lors de l'analyse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <TrendingUp className="h-5 w-5 text-primary" />
            Analyse IA des commandes
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Obtenez des insights sur vos ventes et des recommandations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Période d'analyse</label>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="bg-secondary border-border text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Cette semaine</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
                <SelectItem value="quarter">Ce trimestre</SelectItem>
                <SelectItem value="year">Cette année</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleAnalyze} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Analyse en cours..." : "Analyser les données"}
          </Button>
        </CardContent>
      </Card>

      {analysis && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Revenus total</p>
                    <p className="text-2xl font-bold text-foreground">
                      {analysis.stats.totalRevenue.toLocaleString()}€
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Commandes</p>
                    <p className="text-2xl font-bold text-foreground">
                      {analysis.stats.totalOrders}
                    </p>
                  </div>
                  <ShoppingCart className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Croissance</p>
                    <p className="text-2xl font-bold text-foreground">
                      +{analysis.stats.growthRate}%
                    </p>
                  </div>
                  <ArrowUpRight className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Tendances observées</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.trends.map((trend: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground">
                    <span className="text-primary mt-1">•</span>
                    {trend}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recommandations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analysis.recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground">
                    <span className="text-primary mt-1">✓</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Prédictions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Revenus prévus le mois prochain
                </p>
                <p className="text-xl font-bold text-foreground">
                  {analysis.predictions.nextMonthRevenue.toLocaleString()}€
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Commandes prévues
                </p>
                <p className="text-xl font-bold text-foreground">
                  {analysis.predictions.nextMonthOrders}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Niveau de confiance
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-secondary rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${analysis.predictions.confidence}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {analysis.predictions.confidence}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};