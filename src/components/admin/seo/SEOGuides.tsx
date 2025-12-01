import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, FileText, TrendingUp, CheckCircle2 } from "lucide-react";

export const SEOGuides = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Guides & Aide SEO</h2>
        <p className="text-muted-foreground">
          Apprenez les bonnes pratiques pour améliorer votre référencement
        </p>
      </div>

      <Tabs defaultValue="basics" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basics">
            <BookOpen className="w-4 h-4 mr-2" />
            Les bases
          </TabsTrigger>
          <TabsTrigger value="optimization">
            <TrendingUp className="w-4 h-4 mr-2" />
            Optimisation
          </TabsTrigger>
          <TabsTrigger value="google">
            <FileText className="w-4 h-4 mr-2" />
            Google Console
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basics" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Qu'est-ce que le SEO ?</CardTitle>
              <CardDescription>Les fondamentaux du référencement naturel</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Comment fonctionne Google ?</h4>
                <p className="text-sm text-muted-foreground">
                  Google parcourt votre site, analyse votre contenu et le classe dans ses résultats de recherche.
                  Plus votre contenu est pertinent et optimisé, mieux vous serez positionné.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Les 3 piliers du SEO</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Technique :</strong> Votre site doit être rapide, mobile et bien structuré</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Contenu :</strong> Textes de qualité avec les bons mots-clés</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span><strong>Popularité :</strong> D'autres sites doivent parler de vous (backlinks)</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Les termes à connaître</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="border-l-4 border-primary pl-4">
                <p className="font-semibold">Mots-clés</p>
                <p className="text-sm text-muted-foreground">Les termes que vos clients tapent dans Google pour vous trouver</p>
              </div>
              <div className="border-l-4 border-primary pl-4">
                <p className="font-semibold">Indexation</p>
                <p className="text-sm text-muted-foreground">Quand Google enregistre votre page dans sa base de données</p>
              </div>
              <div className="border-l-4 border-primary pl-4">
                <p className="font-semibold">Position / Ranking</p>
                <p className="text-sm text-muted-foreground">Votre place dans les résultats Google (idéalement page 1)</p>
              </div>
              <div className="border-l-4 border-primary pl-4">
                <p className="font-semibold">Meta Description</p>
                <p className="text-sm text-muted-foreground">Le texte sous votre titre dans les résultats Google</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Comment écrire un bon titre SEO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Alert>
                <AlertDescription>
                  <strong>Règle d'or :</strong> 50-60 caractères maximum, avec votre mot-clé principal au début
                </AlertDescription>
              </Alert>
              <div className="space-y-3">
                <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-sm font-semibold text-green-800 dark:text-green-200 mb-1">✅ Bon exemple</p>
                  <p className="text-sm">"Agence Web Paris - Création Sites Internet Sur-Mesure"</p>
                  <p className="text-xs text-muted-foreground mt-2">Mot-clé au début + localisation + bénéfice</p>
                </div>
                <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-sm font-semibold text-red-800 dark:text-red-200 mb-1">❌ À éviter</p>
                  <p className="text-sm">"Bienvenue sur le site de notre agence"</p>
                  <p className="text-xs text-muted-foreground mt-2">Trop vague, pas de mots-clés</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Optimiser vos descriptions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Alert>
                <AlertDescription>
                  <strong>Objectif :</strong> Donner envie de cliquer en 120-160 caractères
                </AlertDescription>
              </Alert>
              <div className="space-y-2 text-sm">
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Incluez votre mot-clé principal naturellement</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Ajoutez un appel à l'action (Découvrez, Contactez-nous...)</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Mentionnez un bénéfice clair pour le visiteur</span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Checklist SEO rapide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Chaque page a un titre unique et descriptif</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Les descriptions donnent envie de cliquer</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Vos mots-clés sont utilisés naturellement dans le texte</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Toutes les images ont des descriptions (alt)</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Votre site est rapide et mobile-friendly</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="google" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Google Search Console - Guide rapide</CardTitle>
              <CardDescription>Comment utiliser l'outil gratuit de Google</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">1. Créer un compte</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Rendez-vous sur <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">search.google.com/search-console</a>
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">2. Ajouter votre site</h4>
                <p className="text-sm text-muted-foreground">
                  Choisissez "Propriété de domaine" et entrez votre nom de domaine (hds.agency)
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">3. Vérifier votre propriété</h4>
                <p className="text-sm text-muted-foreground">
                  Google vous donnera plusieurs méthodes. La plus simple : ajouter un code dans votre site.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">4. Demander l'indexation</h4>
                <p className="text-sm text-muted-foreground">
                  Une fois vérifié, utilisez l'onglet "Inspection d'URL" pour demander à Google d'indexer vos pages importantes.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comprendre vos statistiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="border-l-4 border-blue-600 pl-4">
                <p className="font-semibold">Impressions</p>
                <p className="text-sm text-muted-foreground">Nombre de fois où votre site apparaît dans Google</p>
              </div>
              <div className="border-l-4 border-green-600 pl-4">
                <p className="font-semibold">Clics</p>
                <p className="text-sm text-muted-foreground">Nombre de fois où quelqu'un clique sur votre résultat</p>
              </div>
              <div className="border-l-4 border-purple-600 pl-4">
                <p className="font-semibold">Position moyenne</p>
                <p className="text-sm text-muted-foreground">Votre classement moyen (1 = premier résultat)</p>
              </div>
              <div className="border-l-4 border-orange-600 pl-4">
                <p className="font-semibold">CTR (Taux de clic)</p>
                <p className="text-sm text-muted-foreground">% de personnes qui cliquent quand elles voient votre résultat</p>
              </div>
            </CardContent>
          </Card>

          <Alert>
            <AlertDescription>
              <strong>Conseil :</strong> Consultez Google Search Console au moins une fois par semaine pour suivre vos progrès et détecter les problèmes rapidement.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
    </div>
  );
};