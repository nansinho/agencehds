import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertTriangle, Info, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export const EmailDeliverabilityGuide = () => {
  return (
    <div className="space-y-6">
      <Alert className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800 dark:text-red-200">
          <strong>Problème détecté :</strong> Vos emails arrivent probablement en spam car les enregistrements DNS SPF, DKIM et DMARC ne sont pas configurés.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            Pourquoi les emails arrivent en spam ?
          </CardTitle>
          <CardDescription>
            Les serveurs de messagerie (Gmail, Outlook, etc.) vérifient l'authenticité de l'expéditeur via des enregistrements DNS.
            Sans ces configurations, vos emails sont marqués comme "non vérifiés" et arrivent en spam.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <CheckCircle2 className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-blue-900 dark:text-blue-100">SPF (Sender Policy Framework)</p>
                <p className="text-sm text-blue-800 dark:text-blue-200">Vérifie que votre serveur est autorisé à envoyer des emails pour votre domaine</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <CheckCircle2 className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-blue-900 dark:text-blue-100">DKIM (DomainKeys Identified Mail)</p>
                <p className="text-sm text-blue-800 dark:text-blue-200">Signe numériquement vos emails pour prouver qu'ils n'ont pas été modifiés</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <CheckCircle2 className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
              <div>
                <p className="font-semibold text-blue-900 dark:text-blue-100">DMARC (Domain-based Message Authentication)</p>
                <p className="text-sm text-blue-800 dark:text-blue-200">Définit la politique à appliquer si SPF ou DKIM échouent</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>📋 Configuration chez Hostinger</CardTitle>
          <CardDescription>
            Suivez ces étapes pour configurer les enregistrements DNS sur votre domaine agencehds.fr
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">1</span>
              Accéder à la configuration DNS
            </h3>
            <ol className="list-decimal list-inside space-y-2 ml-8 text-sm">
              <li>Connectez-vous à votre panel Hostinger</li>
              <li>Allez dans "Domaines" → sélectionnez agencehds.fr</li>
              <li>Cliquez sur "Zone DNS" ou "Gérer les DNS"</li>
            </ol>
            <Button variant="outline" className="mt-3" asChild>
              <a href="https://hpanel.hostinger.com" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Ouvrir Hostinger Panel
              </a>
            </Button>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">2</span>
              Configurer SPF
            </h3>
            <Alert className="mb-3">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Ajoutez un enregistrement TXT pour autoriser Hostinger à envoyer des emails pour votre domaine
              </AlertDescription>
            </Alert>
            <div className="bg-muted p-4 rounded-lg font-mono text-sm space-y-2">
              <div><strong>Type :</strong> TXT</div>
              <div><strong>Nom :</strong> @ (ou agencehds.fr)</div>
              <div><strong>Valeur :</strong> <code className="bg-background px-2 py-1 rounded">v=spf1 include:spf.mailchannels.net include:_spf.hostinger.com ~all</code></div>
              <div><strong>TTL :</strong> 3600</div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">3</span>
              Configurer DKIM
            </h3>
            <Alert className="mb-3">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Hostinger génère automatiquement les clés DKIM. Vous devez les activer dans votre panel email.
              </AlertDescription>
            </Alert>
            <ol className="list-decimal list-inside space-y-2 ml-8 text-sm">
              <li>Dans Hostinger Panel, allez dans "Emails" → "Configuration Email"</li>
              <li>Trouvez la section "DKIM"</li>
              <li>Cliquez sur "Activer DKIM"</li>
              <li>Hostinger ajoutera automatiquement l'enregistrement DNS nécessaire</li>
            </ol>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">4</span>
              Configurer DMARC
            </h3>
            <Alert className="mb-3">
              <Info className="h-4 w-4" />
              <AlertDescription>
                DMARC indique aux serveurs de messagerie comment traiter les emails qui échouent aux vérifications SPF/DKIM
              </AlertDescription>
            </Alert>
            <div className="bg-muted p-4 rounded-lg font-mono text-sm space-y-2">
              <div><strong>Type :</strong> TXT</div>
              <div><strong>Nom :</strong> _dmarc</div>
              <div><strong>Valeur :</strong> <code className="bg-background px-2 py-1 rounded">v=DMARC1; p=quarantine; rua=mailto:contact@agencehds.fr</code></div>
              <div><strong>TTL :</strong> 3600</div>
            </div>
            <div className="mt-3 text-sm text-muted-foreground space-y-1">
              <p><strong>p=quarantine</strong> : Les emails suspects vont en spam (recommandé pour débuter)</p>
              <p><strong>p=reject</strong> : Les emails suspects sont rejetés (à utiliser une fois tout configuré)</p>
              <p><strong>rua=</strong> : Adresse email où recevoir les rapports DMARC</p>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm">5</span>
              Vérifier la configuration
            </h3>
            <div className="space-y-3">
              <p className="text-sm">Après avoir configuré les enregistrements DNS, attendez 24-48h pour la propagation DNS complète.</p>
              <div className="space-y-2">
                <p className="text-sm font-semibold">Outils de vérification gratuits :</p>
                <div className="grid gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href="https://mxtoolbox.com/spf.aspx" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Vérifier SPF
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href="https://mxtoolbox.com/dkim.aspx" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Vérifier DKIM
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href="https://mxtoolbox.com/dmarc.aspx" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Vérifier DMARC
                    </a>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <a href="https://www.mail-tester.com/" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Tester le score de votre email (mail-tester.com)
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800 dark:text-green-200">
              <strong>Astuce :</strong> Envoyez un email de test à mail-tester.com et vérifiez votre score. Un score de 10/10 garantit une bonne délivrabilité !
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>🎯 Bonnes pratiques supplémentaires</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Évitez les mots-clés spam</p>
              <p className="text-sm text-muted-foreground">N'utilisez pas trop de majuscules, de points d'exclamation ou de mots comme "GRATUIT", "URGENT", etc.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Ajoutez un lien de désinscription</p>
              <p className="text-sm text-muted-foreground">Pour les newsletters, incluez toujours un lien de désinscription visible</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Utilisez une adresse reply-to valide</p>
              <p className="text-sm text-muted-foreground">Assurez-vous que les utilisateurs peuvent répondre à vos emails</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Réchauffez votre domaine</p>
              <p className="text-sm text-muted-foreground">Envoyez d'abord quelques emails par jour, puis augmentez progressivement le volume</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};