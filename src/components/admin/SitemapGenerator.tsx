import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RefreshCw, Download, ExternalLink } from "lucide-react";

export const SitemapGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<Date | null>(null);

  const generateSitemap = async () => {
    setIsGenerating(true);
    try {
      // Call the edge function to generate sitemap
      const { data, error } = await supabase.functions.invoke('generate-sitemap');
      
      if (error) throw error;

      // The edge function returns XML content
      if (data) {
        setLastGenerated(new Date());
        toast.success("Sitemap généré avec succès");
        
        // Download the generated sitemap
        const blob = new Blob([data], { type: 'application/xml' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sitemap.xml';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error: any) {
      console.error('Error generating sitemap:', error);
      toast.error("Erreur lors de la génération du sitemap");
    } finally {
      setIsGenerating(false);
    }
  };

  const viewCurrentSitemap = () => {
    window.open('/sitemap.xml', '_blank');
  };

  const submitToGoogle = async () => {
    try {
      // Open Google Search Console submission page
      window.open('https://search.google.com/search-console', '_blank');
      toast.info("Soumettez votre sitemap dans Google Search Console");
    } catch (error) {
      toast.error("Erreur lors de l'ouverture de Google Search Console");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5" />
          Générateur de Sitemap
        </CardTitle>
        <CardDescription>
          Générez automatiquement votre sitemap.xml avec tous les articles de blog et projets
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Button 
            onClick={generateSitemap}
            disabled={isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Génération...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Générer Sitemap
              </>
            )}
          </Button>

          <Button 
            onClick={viewCurrentSitemap}
            variant="outline"
            className="w-full"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Voir Sitemap
          </Button>

          <Button 
            onClick={submitToGoogle}
            variant="outline"
            className="w-full"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Google Search Console
          </Button>
        </div>

        {lastGenerated && (
          <div className="text-sm text-muted-foreground">
            Dernière génération : {lastGenerated.toLocaleString('fr-FR')}
          </div>
        )}

        <div className="rounded-lg bg-muted p-4 space-y-2">
          <h4 className="font-semibold text-sm">Contenu du Sitemap</h4>
          <ul className="text-sm space-y-1 text-muted-foreground">
            <li>✓ Toutes les pages statiques (Accueil, Services, Tarifs, etc.)</li>
            <li>✓ Tous les articles de blog publiés</li>
            <li>✓ Tous les projets du portfolio</li>
            <li>✓ Dates de dernière modification</li>
            <li>✓ Priorités et fréquences de crawl optimisées</li>
          </ul>
        </div>

        <div className="rounded-lg border border-orange-200 bg-orange-50 dark:bg-orange-950 p-4 space-y-2">
          <h4 className="font-semibold text-sm text-orange-900 dark:text-orange-100">
            Instructions importantes
          </h4>
          <ol className="text-sm space-y-1 text-orange-800 dark:text-orange-200 list-decimal list-inside">
            <li>Cliquez sur "Générer Sitemap" pour créer le fichier XML</li>
            <li>Téléchargez le fichier généré</li>
            <li>Remplacez le fichier /public/sitemap.xml par le nouveau</li>
            <li>Soumettez-le dans Google Search Console</li>
            <li>Régénérez le sitemap après chaque nouvel article</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};
