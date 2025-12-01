import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertTriangle, Clock, ExternalLink, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export const GoogleIndexingGuide = () => {
  return (
    <div className="space-y-6">
      <Alert className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
        <Clock className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800 dark:text-amber-200">
          <strong>Important :</strong> L'indexation Google prend généralement entre 3 jours et 4 semaines pour un nouveau site. Soyez patient !
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Plan d'action pour accélérer l'indexation
          </CardTitle>
          <CardDescription>
            Suivez ces étapes dans l'ordre pour maximiser vos chances d'être indexé rapidement
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">1</span>
              Vérifier que votre site est accessible
            </h3>
            <div className="ml-8 space-y-3">
              <p className="text-sm">Testez ces URLs dans votre navigateur (en navigation privée) :</p>
              <div className="space-y-1 text-sm font-mono bg-muted p-3 rounded">
                <div>✓ https://agencehds.fr</div>
                <div>✓ https://www.agencehds.fr</div>
                <div>✓ https://agencehds.fr/sitemap.xml</div>
                <div>✓ https://agencehds.fr/robots.txt</div>
              </div>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Si une de ces URLs ne fonctionne pas, vérifiez vos enregistrements DNS dans Lovable → Paramètres → Domaines
                </AlertDescription>
              </Alert>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">2</span>
              Soumettre votre sitemap dans Google Search Console
            </h3>
            <div className="ml-8 space-y-3">
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Allez sur <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Search Console</a></li>
                <li>Cliquez sur "Indexation" → "Sitemaps" dans le menu de gauche</li>
                <li>Entrez : <code className="bg-muted px-2 py-1 rounded">sitemap.xml</code></li>
                <li>Cliquez sur "Envoyer"</li>
              </ol>
              <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800 dark:text-green-200">
                  Votre sitemap contient toutes les pages importantes de votre site et indique à Google comment les crawler.
                </AlertDescription>
              </Alert>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">3</span>
              Demander l'indexation manuelle des pages clés
            </h3>
            <div className="ml-8 space-y-3">
              <p className="text-sm">Dans Google Search Console, utilisez l'outil "Inspection d'URL" pour forcer l'indexation :</p>
              <div className="space-y-2 text-sm">
                <div className="bg-muted p-3 rounded space-y-2">
                  <div className="font-semibold">Pages prioritaires à soumettre :</div>
                  <ol className="list-decimal list-inside space-y-1 ml-3">
                    <li>https://agencehds.fr/ (page d'accueil)</li>
                    <li>https://agencehds.fr/services</li>
                    <li>https://agencehds.fr/tarifs</li>
                    <li>https://agencehds.fr/projets</li>
                    <li>https://agencehds.fr/a-propos</li>
                    <li>https://agencehds.fr/contact</li>
                  </ol>
                </div>
              </div>
              <Alert>
                <AlertDescription>
                  Pour chaque URL : Collez l'URL → Cliquez "Entrée" → Cliquez "Demander l'indexation"
                </AlertDescription>
              </Alert>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">4</span>
              Créer des backlinks (liens externes)
            </h3>
            <div className="ml-8 space-y-3">
              <p className="text-sm">Google trouve votre site plus rapidement s'il y a des liens depuis d'autres sites :</p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Créez un profil Google Business</strong>
                    <p className="text-muted-foreground">Lien direct vers votre site + améliore le SEO local</p>
                    <Button variant="outline" size="sm" className="mt-2" asChild>
                      <a href="https://business.google.com/" target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Créer un profil Google Business
                      </a>
                    </Button>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Ajoutez votre site sur les réseaux sociaux</strong>
                    <p className="text-muted-foreground">LinkedIn, Facebook, Instagram avec lien vers agencehds.fr</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Créez des profils sur des annuaires</strong>
                    <p className="text-muted-foreground">Pages Jaunes, Yelp, annuaires professionnels locaux</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Partagez votre site</strong>
                    <p className="text-muted-foreground">Dans des forums, groupes Facebook, Reddit (sans spam !)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">5</span>
              Publier du contenu régulièrement
            </h3>
            <div className="ml-8 space-y-3">
              <p className="text-sm">Google aime les sites actifs avec du nouveau contenu :</p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Créez un blog</strong>
                    <p className="text-muted-foreground">Articles sur le développement web, vos projets, actualités tech</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Ajoutez des études de cas</strong>
                    <p className="text-muted-foreground">Détaillez vos projets réalisés avec photos et descriptions</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
                  <div className="text-sm">
                    <strong>Mettez à jour votre contenu</strong>
                    <p className="text-muted-foreground">Ajoutez régulièrement de nouvelles informations sur vos pages existantes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">6</span>
              Vérifier l'état d'indexation
            </h3>
            <div className="ml-8 space-y-3">
              <p className="text-sm">Outils pour vérifier si Google a indexé votre site :</p>
              <div className="grid gap-2">
                <div className="bg-muted p-3 rounded text-sm">
                  <strong>Recherche Google directe :</strong>
                  <code className="block mt-1">site:agencehds.fr</code>
                  <p className="text-muted-foreground mt-1">Si rien n'apparaît, votre site n'est pas encore indexé</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Google Search Console → Vue d'ensemble
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>⏰ Combien de temps ça prend ?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
              <div>
                <strong>3-7 jours :</strong> Pour un site avec du contenu de qualité et des backlinks
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
              <div>
                <strong>1-2 semaines :</strong> Pour un site standard sans backlinks particuliers
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-primary mt-1 flex-shrink-0" />
              <div>
                <strong>2-4 semaines :</strong> Pour un tout nouveau domaine sans historique
              </div>
            </div>
          </div>
          <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800 mt-4">
            <AlertDescription className="text-blue-800 dark:text-blue-200">
              <strong>💡 Astuce :</strong> Pendant que vous attendez l'indexation, concentrez-vous sur la création de contenu de qualité et l'obtention de backlinks. C'est ce qui compte vraiment !
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>🚨 Problèmes courants et solutions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-4">
            <div className="border-l-4 border-red-500 pl-4">
              <p className="font-semibold">❌ "Domaine non vérifié dans Search Console"</p>
              <p className="text-sm text-muted-foreground">Vérifiez que la balise meta Google est bien dans le &lt;head&gt; de votre index.html</p>
            </div>
            <div className="border-l-4 border-red-500 pl-4">
              <p className="font-semibold">❌ "Sitemap introuvable"</p>
              <p className="text-sm text-muted-foreground">Testez https://agencehds.fr/sitemap.xml dans votre navigateur</p>
            </div>
            <div className="border-l-4 border-red-500 pl-4">
              <p className="font-semibold">❌ "Robots.txt bloque l'exploration"</p>
              <p className="text-sm text-muted-foreground">Vérifiez que robots.txt autorise bien Googlebot (déjà configuré)</p>
            </div>
            <div className="border-l-4 border-red-500 pl-4">
              <p className="font-semibold">❌ "Certificat SSL invalide"</p>
              <p className="text-sm text-muted-foreground">Attendez 24h après configuration du domaine pour que SSL soit actif</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};