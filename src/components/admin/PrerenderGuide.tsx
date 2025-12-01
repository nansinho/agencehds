import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, ExternalLink, Code } from "lucide-react";

export const PrerenderGuide = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Prerendering pour le SEO
          </CardTitle>
          <CardDescription>
            Système de prerendering pour que Google indexe correctement votre contenu
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Important :</strong> Le prerendering est essentiel pour le SEO car les bots Google
              voient le HTML complet au lieu du JavaScript React vide.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <h4 className="font-semibold">✅ Ce qui est configuré</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <span>Edge Function <code className="bg-muted px-1 rounded">seo-prerender</code> qui génère du HTML complet</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <span>Contenu statique dans index.html pour l'indexation de base</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <span>Fichier _redirects pour Netlify (redirection automatique des bots)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <span>Génération dynamique du HTML avec données de la base de données</span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-4 space-y-2">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 flex items-center gap-2">
              <Code className="h-4 w-4" />
              Configuration Netlify (déjà faite)
            </h4>
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Le fichier <code>public/_redirects</code> est déjà configuré. Il redirige automatiquement
              les bots (Googlebot, Bingbot, etc.) vers l'edge function de prerendering.
            </p>
            <pre className="text-xs bg-white dark:bg-gray-900 p-2 rounded overflow-x-auto">
{`/*  /prerender/:splat  200  User-Agent: googlebot`}
            </pre>
          </div>

          <div className="rounded-lg bg-orange-50 dark:bg-orange-950 p-4 space-y-2">
            <h4 className="font-semibold text-orange-900 dark:text-orange-100">
              Autres plateformes d'hébergement
            </h4>
            <div className="text-sm text-orange-800 dark:text-orange-200 space-y-2">
              <p><strong>Vercel :</strong> Créer un fichier <code>vercel.json</code> avec les redirections</p>
              <p><strong>Cloudflare Pages :</strong> Utiliser <code>_redirects</code> (même format que Netlify)</p>
              <p><strong>Nginx :</strong> Configurer les redirections dans le fichier de configuration</p>
            </div>
          </div>

          <div className="rounded-lg border border-green-200 bg-green-50 dark:bg-green-950 p-4 space-y-2">
            <h4 className="font-semibold text-green-900 dark:text-green-100">
              Comment vérifier que ça marche ?
            </h4>
            <ol className="text-sm text-green-800 dark:text-green-200 space-y-1 list-decimal list-inside">
              <li>Utilisez l'outil "Test en ligne" de Google Search Console</li>
              <li>Vérifiez que le HTML contient le contenu réel de vos pages</li>
              <li>Regardez les logs de l'edge function dans Supabase</li>
              <li>Testez avec un user-agent de bot : <code>curl -A "Googlebot" https://agencehds.fr</code></li>
            </ol>
          </div>

          <div className="flex gap-2 flex-wrap">
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              <ExternalLink className="h-4 w-4" />
              Google Search Console
            </a>
            <a
              href="https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              <ExternalLink className="h-4 w-4" />
              Guide JavaScript SEO Google
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
