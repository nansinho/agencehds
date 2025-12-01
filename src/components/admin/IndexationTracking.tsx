import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Clock, AlertTriangle, Plus, ExternalLink, RefreshCw, TrendingUp, Eye, Search, Send } from "lucide-react";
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
  error_message: string | null;
  priority: number;
  created_at: string;
  updated_at: string;
}

export const IndexationTracking = () => {
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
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
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, error_message }: { id: string; status: string; error_message?: string }) => {
      const updates: any = {
        status,
        last_checked_at: new Date().toISOString(),
      };
      
      if (status === 'indexed' && !pages?.find(p => p.id === id)?.indexed_at) {
        updates.indexed_at = new Date().toISOString();
      }
      
      if (error_message) {
        updates.error_message = error_message;
      }

      const { error } = await supabase
        .from("indexation_tracking")
        .update(updates)
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
      toast.success("Statut mis à jour");
    },
  });

  const deletePageMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("indexation_tracking")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
      toast.success("Page supprimée du suivi");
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
      toast.success("Données Google Search Console mises à jour");
    },
    onError: (error: any) => {
      toast.error(`Erreur lors de la récupération des données: ${error.message}`);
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
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
      if (data?.data?.inspectionResult) {
        const result = data.data.inspectionResult;
        toast.success(`Statut: ${result.indexStatusResult?.verdict || 'Inconnu'}`);
      }
    },
    onError: (error: any) => {
      toast.error(`Erreur lors de la vérification: ${error.message}`);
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
      toast.success("Demande d'indexation envoyée à Google");
    },
    onError: (error: any) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any; label: string }> = {
      pending: { variant: "secondary", icon: Clock, label: "En attente" },
      indexed: { variant: "default", icon: CheckCircle2, label: "Indexée" },
      error: { variant: "destructive", icon: XCircle, label: "Erreur" },
      not_found: { variant: "outline", icon: AlertTriangle, label: "Non trouvée" }
    };
    
    const config = variants[status] || variants.pending;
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
    errors: pages.filter(p => p.status === 'error' || p.status === 'not_found').length,
    avgPosition: pages.filter(p => p.google_position).reduce((acc, p) => acc + (p.google_position || 0), 0) / pages.filter(p => p.google_position).length || 0,
    totalImpressions: pages.reduce((acc, p) => acc + p.google_impressions, 0),
    totalClicks: pages.reduce((acc, p) => acc + p.google_clicks, 0)
  } : null;

  if (isLoading) {
    return <div className="flex items-center justify-center p-8">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Suivi d'Indexation</h1>
        <p className="text-muted-foreground">Surveillez l'état d'indexation de vos pages sur Google</p>
      </div>

      <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
        <AlertDescription className="text-blue-800 dark:text-blue-200">
          <strong>✅ Connecté à Google Search Console</strong> - Les données peuvent être mises à jour automatiquement via l'API Google.
        </AlertDescription>
      </Alert>

      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pages</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Pages suivies
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Indexées</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.indexed}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round((stats.indexed / stats.total) * 100)}% du total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En attente</CardTitle>
              <Clock className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground mt-1">
                À vérifier
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Position Moy.</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.avgPosition ? stats.avgPosition.toFixed(1) : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Sur Google
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Pages Suivies</CardTitle>
              <CardDescription>Gérez le statut d'indexation de vos pages</CardDescription>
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
                  <DialogTitle>Ajouter une page au suivi</DialogTitle>
                  <DialogDescription>
                    Ajoutez une nouvelle page à suivre pour l'indexation Google
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>URL de la page</Label>
                    <Input
                      value={newPage.page_url}
                      onChange={(e) => setNewPage({ ...newPage, page_url: e.target.value })}
                      placeholder="https://hds.agency/nouvelle-page"
                    />
                  </div>
                  <div>
                    <Label>Titre de la page</Label>
                    <Input
                      value={newPage.page_title}
                      onChange={(e) => setNewPage({ ...newPage, page_title: e.target.value })}
                      placeholder="Titre de la page"
                    />
                  </div>
                  <div>
                    <Label>Priorité (1-10)</Label>
                    <Select value={newPage.priority} onValueChange={(value) => setNewPage({ ...newPage, priority: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(p => (
                          <SelectItem key={p} value={String(p)}>{p} {p >= 8 ? '(Haute)' : p >= 5 ? '(Moyenne)' : '(Basse)'}</SelectItem>
                        ))}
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Priorité</TableHead>
                <TableHead>Page</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Indexée le</TableHead>
                <TableHead>Position</TableHead>
                <TableHead>Impressions</TableHead>
                <TableHead>Clics</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages?.map((page) => (
                <TableRow key={page.id}>
                  <TableCell>
                    <Badge variant="outline">{page.priority}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{page.page_title}</div>
                      <a 
                        href={page.page_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {page.page_url.replace('https://hds.agency', '').replace('https://www.hds.agency', '')}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(page.status)}
                    {page.error_message && (
                      <p className="text-xs text-red-600 mt-1">{page.error_message}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    {page.indexed_at ? (
                      <span className="text-sm text-muted-foreground">
                        {new Date(page.indexed_at).toLocaleDateString('fr-FR')}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {page.google_position ? (
                      <Badge variant="outline">{page.google_position.toFixed(1)}</Badge>
                    ) : '-'}
                  </TableCell>
                  <TableCell>{page.google_impressions || '-'}</TableCell>
                  <TableCell>{page.google_clicks || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Vérifier le statut sur Google"
                        onClick={() => checkIndexStatusMutation.mutate(page.page_url)}
                        disabled={checkIndexStatusMutation.isPending}
                      >
                        <Search className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Demander l'indexation"
                        onClick={() => requestIndexingMutation.mutate(page.page_url)}
                        disabled={requestIndexingMutation.isPending}
                      >
                        <Send className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Select
                        value={page.status}
                        onValueChange={(value) => updateStatusMutation.mutate({ id: page.id, status: value })}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">En attente</SelectItem>
                          <SelectItem value="indexed">Indexée</SelectItem>
                          <SelectItem value="error">Erreur</SelectItem>
                          <SelectItem value="not_found">Non trouvée</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          window.open(`https://search.google.com/search-console/inspect?resource_id=sc-domain:hds.agency&url=${encodeURIComponent(page.page_url)}`, '_blank');
                        }}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm(`Supprimer "${page.page_title}" du suivi ?`)) {
                            deletePageMutation.mutate(page.id);
                          }
                        }}
                      >
                        <XCircle className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {pages && pages.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Aucune page suivie pour le moment
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            variant="default"
            className="w-full justify-start"
            onClick={() => refreshGoogleDataMutation.mutate()}
            disabled={refreshGoogleDataMutation.isPending}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshGoogleDataMutation.isPending ? 'animate-spin' : ''}`} />
            {refreshGoogleDataMutation.isPending ? 'Synchronisation en cours...' : 'Synchroniser avec Google Search Console'}
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => window.open('https://search.google.com/search-console', '_blank')}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Ouvrir Google Search Console
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => window.open(`https://www.google.com/search?q=site:hds.agency`, '_blank')}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Vérifier l'indexation sur Google (site:hds.agency)
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["indexation-tracking"] });
              toast.success("Données actualisées");
            }}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualiser les données locales
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};