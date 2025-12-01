import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, CheckCircle2, ExternalLink, Search, FileText, TrendingUp, Globe, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { GoogleIndexingGuide } from "./GoogleIndexingGuide";

export const GoogleSearchConsoleGuide = () => {
  const [copiedStep, setCopiedStep] = useState<string | null>(null);
  
  const currentDomain = window.location.hostname;
  const verificationMetaTag = `<meta name="google-site-verification" content="VOTRE_CODE_ICI" />`;
  const sitemapUrl = `https://${currentDomain}/sitemap.xml`;

  const copyToClipboard = (text: string, step: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStep(step);
    toast.success("Copié dans le presse-papier");
    setTimeout(() => setCopiedStep(null), 2000);
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Search className="w-6 h-6 text-primary" />
            Google Search Console - Guide de Configuration
          </CardTitle>
          <CardDescription className="text-base">
            Configurez Google Search Console pour améliorer votre visibilité et suivre vos performances SEO
          </CardDescription>
        </CardHeader>
      </Card>

      <Alert className="border-blue-200 bg-blue-50">
        <Globe className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-900">
          <strong>Important:</strong> Votre site doit être publié sur un domaine personnalisé pour être indexé par Google. 
          Les domaines temporaires Lovable ne sont pas indexés.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="setup" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="setup">Configuration</TabsTrigger>
          <TabsTrigger value="verification">Vérification</TabsTrigger>
          <TabsTrigger value="sitemap">Sitemap</TabsTrigger>
          <TabsTrigger value="monitoring">Suivi</TabsTrigger>
        </TabsList>

        <TabsContent value="setup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Étape 1: Créer un compte Google Search Console</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">1</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Accédez à Google Search Console</p>
                    <Button 
                      variant="outline" 
                      className="w-full sm:w-auto"
                      onClick={() => window.open('https://search.google.com/search-console', '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Ouvrir Google Search Console
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">2</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Connectez-vous avec votre compte Google</p>
                    <p className="text-sm text-muted-foreground">
                      Utilisez un compte Gmail professionnel pour gérer votre site
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">3</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Cliquez sur "Ajouter une propriété"</p>
                    <p className="text-sm text-muted-foreground">
                      Choisissez "Préfixe de l'URL" et entrez l'URL complète de votre site
                    </p>
                    <div className="mt-2 p-3 bg-muted rounded-lg">
                      <code className="text-sm">https://votre-domaine.com</code>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verification" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Étape 2: Vérifier la propriété de votre site</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  Google propose plusieurs méthodes de vérification. La méthode par balise HTML est la plus simple.
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">1</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Choisissez "Balise HTML" comme méthode de vérification</p>
                    <p className="text-sm text-muted-foreground">
                      Google vous fournira une balise meta à ajouter dans le &lt;head&gt; de votre site
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">2</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">La balise est déjà présente dans votre site</p>
                    <div className="mt-2 p-3 bg-muted rounded-lg relative">
                      <code className="text-xs block whitespace-pre-wrap break-all">
                        {verificationMetaTag}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-2 right-2"
                        onClick={() => copyToClipboard(verificationMetaTag, 'meta')}
                      >
                        {copiedStep === 'meta' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <Alert className="mt-3 border-yellow-200 bg-yellow-50">
                      <AlertDescription className="text-yellow-900 text-sm">
                        <strong>Important:</strong> Remplacez "VOTRE_CODE_ICI" par le code de vérification fourni par Google dans le fichier <code className="bg-yellow-100 px-1 rounded">index.html</code>
                      </AlertDescription>
                    </Alert>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">3</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Publiez votre site avec la modification</p>
                    <p className="text-sm text-muted-foreground">
                      Utilisez le bouton "Publish" dans Lovable pour déployer les changements
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">4</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Cliquez sur "Vérifier" dans Google Search Console</p>
                    <p className="text-sm text-muted-foreground">
                      La vérification peut prendre quelques minutes
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sitemap" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Étape 3: Soumettre votre sitemap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Badge className="mt-1">1</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Accédez à la section "Sitemaps"</p>
                    <p className="text-sm text-muted-foreground">
                      Dans le menu de gauche de Google Search Console
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">2</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Ajoutez l'URL de votre sitemap</p>
                    <div className="mt-2 p-3 bg-muted rounded-lg relative">
                      <code className="text-sm block break-all">{sitemapUrl}</code>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-2 right-2"
                        onClick={() => copyToClipboard(sitemapUrl, 'sitemap')}
                      >
                        {copiedStep === 'sitemap' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge className="mt-1">3</Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">Cliquez sur "Envoyer"</p>
                    <p className="text-sm text-muted-foreground">
                      Google commencera à explorer votre site dans les prochaines heures
                    </p>
                  </div>
                </div>

                <Alert className="border-green-200 bg-green-50">
                  <FileText className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-900">
                    Votre sitemap XML est généré automatiquement et se met à jour avec le contenu de votre site
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Étape 4: Surveiller vos performances</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Search className="w-5 h-5 text-primary" />
                      Performances de recherche
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    <ul className="space-y-2">
                      <li>• Nombre d'impressions</li>
                      <li>• Clics et taux de clic (CTR)</li>
                      <li>• Position moyenne dans les résultats</li>
                      <li>• Requêtes principales</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      Couverture d'indexation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    <ul className="space-y-2">
                      <li>• Pages indexées</li>
                      <li>• Erreurs d'exploration</li>
                      <li>• Pages exclues</li>
                      <li>• Avertissements</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <Alert>
                <AlertDescription>
                  <strong>Patience nécessaire:</strong> L'indexation complète peut prendre 2-4 semaines. 
                  Continuez à ajouter du contenu de qualité et des backlinks pour accélérer le processus.
                </AlertDescription>
              </Alert>

              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-lg">Conseils pour améliorer votre indexation</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Publiez régulièrement du contenu frais et de qualité</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Optimisez vos titres et descriptions pour le SEO</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Créez des backlinks depuis d'autres sites de qualité</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Assurez-vous que votre site est rapide et responsive</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>Utilisez les balises structurées (Schema.org)</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="indexing">
          <GoogleIndexingGuide />
        </TabsContent>
      </Tabs>
    </div>
  );
};