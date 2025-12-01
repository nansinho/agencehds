import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { PlayCircle, CheckCircle2, XCircle, AlertCircle, Loader2, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface TestResult {
  test: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: string;
}

export const SEOTester = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);

  const runTests = async () => {
    setIsRunning(true);
    setResults([]);
    const testResults: TestResult[] = [];

    try {
      // Test 1: Vérifier le sitemap
      testResults.push(await testSitemap());

      // Test 2: Vérifier l'edge function prerender
      testResults.push(await testPrerenderFunction());

      // Test 3: Vérifier les meta tags dynamiques
      testResults.push(await testDynamicSEO());

      // Test 4: Vérifier le contenu HTML statique
      testResults.push(await testStaticHTML());

      // Test 5: Vérifier les articles de blog
      testResults.push(await testBlogPosts());

      // Test 6: Vérifier les projets
      testResults.push(await testProjects());

      setResults(testResults);

      const passCount = testResults.filter(r => r.status === 'pass').length;
      const totalTests = testResults.length;

      if (passCount === totalTests) {
        toast.success(`Tous les tests réussis ! (${passCount}/${totalTests})`);
      } else {
        toast.warning(`Tests terminés : ${passCount}/${totalTests} réussis`);
      }
    } catch (error) {
      console.error('Error running tests:', error);
      toast.error("Erreur lors des tests");
    } finally {
      setIsRunning(false);
    }
  };

  const testSitemap = async (): Promise<TestResult> => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-sitemap');
      
      if (error) throw error;

      if (data && typeof data === 'string' && data.includes('<?xml')) {
        const urlCount = (data.match(/<url>/g) || []).length;
        return {
          test: 'Sitemap XML',
          status: 'pass',
          message: `Sitemap généré avec succès`,
          details: `${urlCount} URLs trouvées dans le sitemap`
        };
      }

      return {
        test: 'Sitemap XML',
        status: 'fail',
        message: 'Format de sitemap invalide'
      };
    } catch (error: any) {
      return {
        test: 'Sitemap XML',
        status: 'fail',
        message: `Erreur : ${error.message}`
      };
    }
  };

  const testPrerenderFunction = async (): Promise<TestResult> => {
    try {
      // Test si l'edge function répond
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/seo-prerender`, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)',
        },
      });

      if (response.ok) {
        const html = await response.text();
        
        // Vérifier que c'est bien du HTML
        if (html.includes('<!DOCTYPE html>') || html.includes('<html')) {
          return {
            test: 'Edge Function Prerender',
            status: 'pass',
            message: 'Fonction de prerendering active',
            details: `HTML généré (${Math.round(html.length / 1024)}KB)`
          };
        }
        
        return {
          test: 'Edge Function Prerender',
          status: 'warning',
          message: 'Fonction répond mais pas de HTML',
          details: response.statusText
        };
      }

      return {
        test: 'Edge Function Prerender',
        status: 'fail',
        message: `HTTP ${response.status}`,
        details: response.statusText
      };
    } catch (error: any) {
      return {
        test: 'Edge Function Prerender',
        status: 'fail',
        message: 'Fonction non accessible',
        details: error.message
      };
    }
  };

  const testDynamicSEO = async (): Promise<TestResult> => {
    try {
      const { data: seoSettings, error } = await supabase
        .from('seo_settings')
        .select('*')
        .limit(1);

      if (error) throw error;

      if (seoSettings && seoSettings.length > 0) {
        return {
          test: 'Meta Tags Dynamiques',
          status: 'pass',
          message: 'Configuration SEO active',
          details: `${seoSettings.length} page(s) configurée(s)`
        };
      }

      return {
        test: 'Meta Tags Dynamiques',
        status: 'warning',
        message: 'Aucune page configurée',
        details: 'Ajoutez des meta tags dans la section SEO'
      };
    } catch (error: any) {
      return {
        test: 'Meta Tags Dynamiques',
        status: 'fail',
        message: 'Erreur base de données',
        details: error.message
      };
    }
  };

  const testStaticHTML = async (): Promise<TestResult> => {
    try {
      // Vérifier si index.html contient du contenu statique
      const response = await fetch('/');
      const html = await response.text();

      // Chercher le contenu statique qu'on a ajouté
      if (html.includes('static-content') || html.includes('Agence HDS')) {
        const contentLength = html.match(/<main>(.*?)<\/main>/s)?.[1]?.length || 0;
        
        return {
          test: 'Contenu HTML Statique',
          status: 'pass',
          message: 'Contenu statique présent',
          details: `${Math.round(contentLength / 100)} mots approximatifs`
        };
      }

      return {
        test: 'Contenu HTML Statique',
        status: 'warning',
        message: 'Peu de contenu statique',
        details: 'Le HTML ne contient pas assez de contenu pour les bots'
      };
    } catch (error: any) {
      return {
        test: 'Contenu HTML Statique',
        status: 'fail',
        message: 'Impossible de vérifier',
        details: error.message
      };
    }
  };

  const testBlogPosts = async (): Promise<TestResult> => {
    try {
      const { data: posts, error } = await supabase
        .from('blog_posts')
        .select('slug, title, seo_title, seo_description')
        .eq('status', 'published')
        .limit(5);

      if (error) throw error;

      if (posts && posts.length > 0) {
        const withSEO = posts.filter(p => p.seo_title && p.seo_description).length;
        const percentage = Math.round((withSEO / posts.length) * 100);

        return {
          test: 'Articles de Blog',
          status: withSEO === posts.length ? 'pass' : 'warning',
          message: `${posts.length} article(s) publié(s)`,
          details: `${percentage}% ont des meta SEO optimisés`
        };
      }

      return {
        test: 'Articles de Blog',
        status: 'warning',
        message: 'Aucun article publié',
        details: 'Créez des articles pour améliorer le SEO'
      };
    } catch (error: any) {
      return {
        test: 'Articles de Blog',
        status: 'fail',
        message: 'Erreur base de données',
        details: error.message
      };
    }
  };

  const testProjects = async (): Promise<TestResult> => {
    try {
      const { data: projects, error } = await supabase
        .from('projects')
        .select('slug, title, short_description')
        .limit(5);

      if (error) throw error;

      if (projects && projects.length > 0) {
        const withDesc = projects.filter(p => p.short_description).length;
        const percentage = Math.round((withDesc / projects.length) * 100);

        return {
          test: 'Portfolio Projets',
          status: withDesc === projects.length ? 'pass' : 'warning',
          message: `${projects.length} projet(s) en ligne`,
          details: `${percentage}% ont une description`
        };
      }

      return {
        test: 'Portfolio Projets',
        status: 'warning',
        message: 'Aucun projet',
        details: 'Ajoutez des projets au portfolio'
      };
    } catch (error: any) {
      return {
        test: 'Portfolio Projets',
        status: 'fail',
        message: 'Erreur base de données',
        details: error.message
      };
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'pass':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'pass':
        return <Badge className="bg-green-600">Réussi</Badge>;
      case 'fail':
        return <Badge variant="destructive">Échoué</Badge>;
      case 'warning':
        return <Badge variant="secondary">Attention</Badge>;
    }
  };

  const passCount = results.filter(r => r.status === 'pass').length;
  const failCount = results.filter(r => r.status === 'fail').length;
  const warningCount = results.filter(r => r.status === 'warning').length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlayCircle className="h-5 w-5" />
          Test SEO Automatique
        </CardTitle>
        <CardDescription>
          Vérifiez que votre configuration SEO fonctionne correctement
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Button 
            onClick={runTests}
            disabled={isRunning}
            size="lg"
          >
            {isRunning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Tests en cours...
              </>
            ) : (
              <>
                <PlayCircle className="mr-2 h-4 w-4" />
                Lancer les tests
              </>
            )}
          </Button>

          {results.length > 0 && (
            <div className="flex gap-2">
              {passCount > 0 && (
                <Badge className="bg-green-600">{passCount} ✓</Badge>
              )}
              {warningCount > 0 && (
                <Badge variant="secondary">{warningCount} ⚠</Badge>
              )}
              {failCount > 0 && (
                <Badge variant="destructive">{failCount} ✗</Badge>
              )}
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((result, index) => (
              <div 
                key={index}
                className="border rounded-lg p-4 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <p className="font-semibold">{result.test}</p>
                      <p className="text-sm text-muted-foreground">{result.message}</p>
                    </div>
                  </div>
                  {getStatusBadge(result.status)}
                </div>
                
                {result.details && (
                  <p className="text-xs text-muted-foreground pl-8">
                    {result.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Conseil :</strong> Lancez ces tests après chaque modification SEO importante.
            Pour un test complet, utilisez aussi Google Search Console et PageSpeed Insights.
          </AlertDescription>
        </Alert>

        <div className="flex gap-2 flex-wrap pt-2">
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            Google Search Console
          </a>
          <a
            href="https://pagespeed.web.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            PageSpeed Insights
          </a>
        </div>
      </CardContent>
    </Card>
  );
};
