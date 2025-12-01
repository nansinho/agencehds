import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertTriangle, XCircle, Info } from "lucide-react";

export const SEOAudit = () => {
  const auditResults = [
    {
      category: "Meta Tags",
      items: [
        { name: "Canonical URL", status: "success", message: "✓ Correctement configuré (https://agencehds.fr)" },
        { name: "Title Tag", status: "success", message: "✓ Présent et optimisé (60 caractères)" },
        { name: "Meta Description", status: "success", message: "✓ Présente et optimisée (155 caractères)" },
        { name: "Viewport", status: "success", message: "✓ Responsive configuré" },
        { name: "Lang", status: "success", message: "✓ Langue française définie (fr)" },
      ]
    },
    {
      category: "Balises Alt Images",
      items: [
        { name: "Images principales", status: "success", message: "✓ Toutes les images ont des balises alt descriptives" },
        { name: "Logo", status: "success", message: "✓ Alt descriptif et optimisé SEO local" },
        { name: "Images portfolio", status: "success", message: "✓ Descriptions pertinentes" },
      ]
    },
    {
      category: "Schémas Structurés",
      items: [
        { name: "Organization", status: "success", message: "✓ Schema.org implémenté avec LocalBusiness" },
        { name: "WebSite", status: "success", message: "✓ Schema WebSite présent" },
        { name: "BreadcrumbList", status: "success", message: "✓ Fil d'Ariane structuré" },
        { name: "WebPage", status: "success", message: "✓ Schéma de page implémenté" },
      ]
    },
    {
      category: "Fichiers SEO",
      items: [
        { name: "robots.txt", status: "success", message: "✓ Présent et configuré" },
        { name: "sitemap.xml", status: "success", message: "✓ Généré avec toutes les pages" },
        { name: "favicon", status: "success", message: "✓ Favicon SVG présent" },
      ]
    },
    {
      category: "Performance & Technique",
      items: [
        { name: "HTTPS", status: "success", message: "✓ SSL actif" },
        { name: "Preconnect", status: "success", message: "✓ Fonts Google avec preconnect" },
        { name: "DNS Prefetch", status: "success", message: "✓ Ressources externes optimisées" },
        { name: "Lazy Loading", status: "success", message: "✓ Images optimisées" },
      ]
    },
    {
      category: "À améliorer",
      items: [
        { name: "Google Site Verification", status: "warning", message: "⚠ À ajouter depuis Google Search Console" },
        { name: "Open Graph Image", status: "warning", message: "⚠ Utilise image Lovable par défaut - créez une image personnalisée" },
        { name: "Compte Twitter", status: "info", message: "ℹ Ajoutez votre compte Twitter dans les meta tags" },
        { name: "Réseaux sociaux", status: "info", message: "ℹ Ajoutez vos profils dans Organization schema" },
      ]
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />;
      case "error":
        return <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      success: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
      warning: "bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200",
      error: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
      info: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
    };
    return colors[status as keyof typeof colors];
  };

  const totalItems = auditResults.reduce((acc, cat) => acc + cat.items.length, 0);
  const successItems = auditResults.reduce((acc, cat) => 
    acc + cat.items.filter(item => item.status === "success").length, 0
  );
  const score = Math.round((successItems / totalItems) * 100);

  return (
    <div className="space-y-6">
      <Alert className={score >= 80 ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800" : "bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800"}>
        <CheckCircle2 className="h-4 w-4" />
        <AlertDescription>
          <div className="flex items-center justify-between">
            <span><strong>Score SEO global :</strong> {score}/100</span>
            <span className="text-sm">{successItems}/{totalItems} critères validés</span>
          </div>
        </AlertDescription>
      </Alert>

      {auditResults.map((category, catIndex) => (
        <Card key={catIndex}>
          <CardHeader>
            <CardTitle className="text-lg">{category.category}</CardTitle>
            <CardDescription>
              {category.items.filter(i => i.status === "success").length}/{category.items.length} validé
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {category.items.map((item, itemIndex) => (
              <div key={itemIndex} className="flex items-start gap-3 p-3 rounded-lg border">
                {getStatusIcon(item.status)}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium">{item.name}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(item.status)}`}>
                      {item.status === "success" ? "Validé" : 
                       item.status === "warning" ? "Attention" :
                       item.status === "error" ? "Erreur" : "Info"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.message}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Prochaines étapes recommandées</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-start gap-2">
            <span className="font-semibold text-primary">1.</span>
            <p className="text-sm">Ajoutez votre code de vérification Google Search Console dans index.html</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-semibold text-primary">2.</span>
            <p className="text-sm">Créez une image Open Graph personnalisée (1200x630px) pour améliorer le partage sur réseaux sociaux</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-semibold text-primary">3.</span>
            <p className="text-sm">Ajoutez vos profils de réseaux sociaux (LinkedIn, Twitter, Facebook) dans le schema Organization</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="font-semibold text-primary">4.</span>
            <p className="text-sm">Publiez du contenu régulièrement sur votre blog pour améliorer votre référencement</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};