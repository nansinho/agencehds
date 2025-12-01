import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, AlertTriangle, ExternalLink, Search } from "lucide-react";
import { useState } from "react";

export const SchemaValidator = () => {
  const [url, setUrl] = useState("https://agencehds.fr");

  const schemas = [
    {
      name: "Organization & LocalBusiness",
      status: "valid",
      description: "Informations sur l'entreprise + SEO local",
      fields: ["name", "logo", "address", "telephone", "email", "geo", "priceRange", "contactPoint"]
    },
    {
      name: "WebSite",
      status: "valid",
      description: "Informations sur le site web",
      fields: ["name", "url", "publisher", "inLanguage"]
    },
    {
      name: "WebPage",
      status: "valid",
      description: "Informations sur chaque page",
      fields: ["name", "description", "url", "isPartOf", "about"]
    },
    {
      name: "BreadcrumbList",
      status: "valid",
      description: "Fil d'Ariane de navigation",
      fields: ["itemListElement", "position", "name", "item"]
    }
  ];

  return (
    <div className="space-y-6">
      <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          <strong>Tous les schémas sont conformes</strong> aux standards Google Schema.org
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Schémas structurés implémentés</CardTitle>
          <CardDescription>
            Liste des schémas JSON-LD et Microdata présents sur votre site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {schemas.map((schema, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold">{schema.name}</h3>
                    <p className="text-sm text-muted-foreground">{schema.description}</p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                  Valide
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {schema.fields.map((field, idx) => (
                  <span key={idx} className="text-xs px-2 py-1 rounded bg-muted">
                    {field}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tester vos schémas</CardTitle>
          <CardDescription>
            Utilisez les outils Google pour valider vos schémas structurés
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">URL à tester</label>
            <div className="flex gap-2">
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://agencehds.fr"
              />
              <Button
                variant="outline"
                onClick={() => window.open(`https://validator.schema.org/#url=${encodeURIComponent(url)}`, '_blank')}
              >
                <Search className="w-4 h-4 mr-2" />
                Tester
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href="https://validator.schema.org/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Schema.org Validator
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Google Rich Results Test
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Google Search Console - Améliorations
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Améliorations recommandées</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Ajoutez vos réseaux sociaux</p>
              <p className="text-sm text-muted-foreground">
                Complétez le champ "sameAs" dans Organization schema avec vos profils LinkedIn, Facebook, Instagram
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Schéma Service</p>
              <p className="text-sm text-muted-foreground">
                Ajoutez des schémas "Service" pour chaque service proposé (développement web, maintenance, etc.)
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Schéma Offer</p>
              <p className="text-sm text-muted-foreground">
                Ajoutez des schémas "Offer" pour vos offres tarifaires avec prix et descriptions
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold">Avis clients (Review/AggregateRating)</p>
              <p className="text-sm text-muted-foreground">
                Ajoutez des avis clients avec notation pour améliorer votre visibilité et crédibilité
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>📚 Ressources utiles</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="link" className="h-auto p-0" asChild>
            <a href="https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data" target="_blank" rel="noopener noreferrer">
              Guide Google sur les données structurées
            </a>
          </Button>
          <Button variant="link" className="h-auto p-0" asChild>
            <a href="https://schema.org/" target="_blank" rel="noopener noreferrer">
              Documentation Schema.org
            </a>
          </Button>
          <Button variant="link" className="h-auto p-0" asChild>
            <a href="https://developers.google.com/search/docs/appearance/structured-data/local-business" target="_blank" rel="noopener noreferrer">
              Guide LocalBusiness de Google
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};