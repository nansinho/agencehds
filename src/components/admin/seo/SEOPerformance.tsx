import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle2, Clock, XCircle, AlertTriangle, Plus, Eye, TrendingUp, Search, Send, RefreshCw, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface IndexationPage {
  id: string;
  page_url: string;
  page_title: string;
  status: 'pending' | 'indexed' | 'error' | 'not_found';
  last_checked_at: string | null;
  indexed_at: string | null;
  google_impressions: number;
  google_clicks: number;
  google_position: number | null;
  priority: number;
}

export const SEOPerformance = () => {
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [newPage, setNewPage] = useState({
    page_url: "",
    page_title: "",
    priority: "5"
  });

  const { data: pages, isLoading } = useQuery({
    queryKey: ["indexation-tracking"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("indexation_tracking")
        .select("*")
        .order("priority", { ascending: false });
      
      if (error) throw error;
      return data as IndexationPage[];
    },
  });

  const addPageMutation = useMutation({
    mutationFn: async (page: typeof newPage) => {
      const { error } = await supabase
        .from("indexation_tracking")
        .insert([{
          page_url: page.page_url,
          page_title: page.page_title,
          priority: parseInt(page.priority)
        }]);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
      setIsAddDialogOpen(false);
      setNewPage({ page_url: "", page_title: "", priority: "5" });
      toast.success("Page ajoutée au suivi");
    },
  });

  const refreshGoogleDataMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('google-search-console', {
        body: { action: 'getPerformance' }
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
      toast.success("Données mises à jour depuis Google");
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const checkIndexStatusMutation = useMutation({
    mutationFn: async (pageUrl: string) => {
      const { data, error } = await supabase.functions.invoke('google-search-console', {
        body: { 
          action: 'checkIndexStatus',
          pageUrl,
          siteUrl: 'sc-domain:hds.agency'
        }
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
      toast.success("Statut vérifié");
    },
  });

  const requestIndexingMutation = useMutation({
    mutationFn: async (pageUrl: string) => {
      const { data, error } = await supabase.functions.invoke('google-search-console', {
        body: { 
          action: 'requestIndexing',
          pageUrl
        }
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Demande envoyée à Google");
    },
  });

  const testGoogleSync = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    try {
      console.log('🔄 Vérification des propriétés disponibles...');
      
      // First, list available sites
      const { data: sitesData, error: sitesError } = await supabase.functions.invoke('google-search-console', {
        body: { action: 'listSites' }
      });

      if (sitesError) {
        console.error('❌ Erreur lors de la récupération des sites:', sitesError);
        setTestResult({ success: false, error: sitesError.message });
        toast.error(`Erreur: ${sitesError.message}`);
        setIsTesting(false);
        return;
      }

      console.log('Sites disponibles:', sitesData);
      
      if (!sitesData.siteEntry || sitesData.siteEntry.length === 0) {
        setTestResult({ 
          success: false, 
          error: 'Aucune propriété Search Console trouvée. Vérifiez que le compte de service a bien été ajouté.' 
        });
        toast.error('Aucune propriété trouvée');
        setIsTesting(false);
        return;
      }

      console.log('🔄 Synchronisation avec Google Search Console...');
      
      const { data, error } = await supabase.functions.invoke('google-search-console', {
        body: { action: 'getPerformance' }
      });
      
      if (error) {
        console.error('❌ Erreur:', error);
        setTestResult({ success: false, error: error.message });
        toast.error(`Erreur: ${error.message}`);
      } else {
        console.log('✅ Données récupérées:', data);
        
        // Récupérer les données actualisées de la base
        const { data: updatedPages } = await supabase
          .from("indexation_tracking")
          .select("*")
          .order("priority", { ascending: false });
        
        setTestResult({ 
          success: true, 
          apiResponse: data,
          databasePages: updatedPages,
          summary: {
            totalPages: data?.data?.rows?.length || 0,
            pagesUpdated: updatedPages?.filter((p: any) => p.google_clicks > 0 || p.google_impressions > 0).length || 0
          }
        });
        
        queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
        toast.success("Test réussi ! Données synchronisées ✅");
      }
    } catch (err: any) {
      console.error('❌ Exception:', err);
      setTestResult({ success: false, error: err.message });
      toast.error(`Exception: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { variant: "secondary" as const, icon: Clock, label: "En attente" },
      indexed: { variant: "default" as const, icon: CheckCircle2, label: "Indexée" },
      error: { variant: "destructive" as const, icon: XCircle, label: "Erreur" },
      not_found: { variant: "outline" as const, icon: AlertTriangle, label: "Non trouvée" }
    }[status] || { variant: "secondary" as const, icon: Clock, label: "En attente" };
    
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const stats = pages ? {
    total: pages.length,
    indexed: pages.filter(p => p.status === 'indexed').length,
    pending: pages.filter(p => p.status === 'pending').length,
    avgPosition: pages.filter(p => p.google_position).reduce((acc, p) => acc + (p.google_position || 0), 0) / pages.filter(p => p.google_position).length || 0,
  } : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Performance Google</h2>
          <p className="text-muted-foreground">
            Suivez vos positions et l'indexation de vos pages
          </p>
        </div>
        <Button onClick={() => refreshGoogleDataMutation.mutate()} disabled={refreshGoogleDataMutation.isPending}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200">
        <AlertDescription>
          <strong>Connecté à Google Search Console</strong> - Vos données de performance sont synchronisées automatiquement
        </AlertDescription>
      </Alert>

      {/* Zone de test */}
      <Card className="border-green-200 bg-green-50/50 dark:bg-green-950/20">
        <CardHeader>
          <CardTitle className="text-green-700 dark:text-green-400 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Test de Synchronisation Google
          </CardTitle>
          <CardDescription>
            Cliquez pour récupérer en temps réel les données depuis Google Search Console
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={testGoogleSync} 
            disabled={isTesting}
            size="lg"
            className="w-full"
          >
            {isTesting ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Synchronisation en cours...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Tester la synchronisation maintenant
              </>
            )}
          </Button>

          {testResult && (
            <div className="space-y-3">
              {testResult.success ? (
                <>
                  <Alert className="bg-green-100 border-green-300">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      <strong>✅ Synchronisation réussie !</strong>
                      <div className="mt-2 text-sm space-y-1">
                        <p>• {testResult.summary.totalPages} pages trouvées dans Google Search Console</p>
                        <p>• {testResult.summary.pagesUpdated} pages mises à jour dans la base de données</p>
                      </div>
                    </AlertDescription>
                  </Alert>

                  <div className="bg-white dark:bg-gray-900 rounded-lg border p-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      Exemple de données récupérées :
                    </h4>
                    <div className="space-y-3">
                      {testResult.databasePages?.slice(0, 3).map((page: any, idx: number) => (
                        <div key={idx} className="bg-muted/50 rounded p-3 text-sm">
                          <p className="font-mono text-xs text-blue-600 mb-2">{page.page_url}</p>
                          <div className="grid grid-cols-3 gap-3">
                            <div>
                              <span className="text-muted-foreground">Clics:</span>
                              <span className="font-bold ml-2">{page.google_clicks || 0}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Impressions:</span>
                              <span className="font-bold ml-2">{page.google_impressions || 0}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Position:</span>
                              <span className="font-bold ml-2">
                                {page.google_position ? `#${page.google_position.toFixed(1)}` : 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <details className="bg-gray-50 dark:bg-gray-900 rounded border p-3">
                    <summary className="cursor-pointer text-sm font-semibold mb-2">
                      Voir la réponse brute de l'API Google
                    </summary>
                    <pre className="text-xs overflow-auto max-h-64 p-2 bg-black text-green-400 rounded">
                      {JSON.stringify(testResult.apiResponse, null, 2)}
                    </pre>
                  </details>
                </>
              ) : (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Erreur de synchronisation</strong>
                    <p className="text-sm mt-1">{testResult.error}</p>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Pages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">suivies</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Indexées</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.indexed}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round((stats.indexed / stats.total) * 100)}% du total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">En attente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-amber-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground mt-1">à vérifier</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Position moyenne</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {stats.avgPosition ? stats.avgPosition.toFixed(1) : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">sur Google</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Pages suivies</CardTitle>
              <CardDescription>Suivez le statut d'indexation et les performances</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter une page
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Suivre une nouvelle page</DialogTitle>
                  <DialogDescription>
                    Ajoutez une page pour suivre son indexation sur Google
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>URL complète de la page</Label>
                    <Input
                      value={newPage.page_url}
                      onChange={(e) => setNewPage({ ...newPage, page_url: e.target.value })}
                      placeholder="https://hds.agency/services"
                    />
                  </div>
                  <div>
                    <Label>Titre de la page</Label>
                    <Input
                      value={newPage.page_title}
                      onChange={(e) => setNewPage({ ...newPage, page_title: e.target.value })}
                      placeholder="Services"
                    />
                  </div>
                  <div>
                    <Label>Priorité</Label>
                    <Select value={newPage.priority} onValueChange={(value) => setNewPage({ ...newPage, priority: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10 - Très haute</SelectItem>
                        <SelectItem value="7">7 - Haute</SelectItem>
                        <SelectItem value="5">5 - Normale</SelectItem>
                        <SelectItem value="3">3 - Basse</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={() => addPageMutation.mutate(newPage)} className="w-full">
                    Ajouter au suivi
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Chargement...</p>
          ) : pages && pages.length > 0 ? (
            <div className="space-y-3">
              {pages.map((page) => (
                <div key={page.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">P{page.priority}</Badge>
                        {getStatusBadge(page.status)}
                      </div>
                      <p className="font-semibold mb-1">{page.page_title}</p>
                      <a 
                        href={page.page_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {page.page_url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Position</p>
                      <p className="font-semibold">
                        {page.google_position ? `#${page.google_position.toFixed(1)}` : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Impressions</p>
                      <p className="font-semibold">{page.google_impressions || '-'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Clics</p>
                      <p className="font-semibold">{page.google_clicks || '-'}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => checkIndexStatusMutation.mutate(page.page_url)}
                      disabled={checkIndexStatusMutation.isPending}
                    >
                      <Search className="w-3 h-3 mr-2" />
                      Vérifier
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => requestIndexingMutation.mutate(page.page_url)}
                      disabled={requestIndexingMutation.isPending}
                    >
                      <Send className="w-3 h-3 mr-2" />
                      Demander indexation
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        window.open(`https://search.google.com/search-console/inspect?resource_id=sc-domain:hds.agency&url=${encodeURIComponent(page.page_url)}`, '_blank');
                      }}
                    >
                      Voir dans GSC
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Aucune page suivie. Ajoutez des pages pour suivre leur performance.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};