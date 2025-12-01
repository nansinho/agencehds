import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe } from "lucide-react";

interface GoogleSnippetPreviewProps {
  title: string;
  description: string;
  url: string;
}

export const GoogleSnippetPreview = ({ title, description, url }: GoogleSnippetPreviewProps) => {
  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Globe className="h-4 w-4" />
          Aperçu Google
        </CardTitle>
        <CardDescription>Voici comment votre page apparaîtra dans les résultats de recherche</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="bg-muted/30 p-4 rounded-lg border border-border">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Globe className="h-3 w-3" />
              <span>www.hds-agency.fr{url}</span>
            </div>
            <div className="text-lg text-primary font-medium hover:underline cursor-pointer line-clamp-1">
              {title || "Titre de la page"}
            </div>
            <div className="text-sm text-muted-foreground line-clamp-2">
              {description || "Description de la page qui apparaîtra dans les résultats de recherche Google"}
            </div>
          </div>
        </div>
        
        {/* SEO Tips */}
        <div className="space-y-1 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Longueur titre</span>
            <span className={`font-medium ${
              title.length >= 30 && title.length <= 60 
                ? "text-primary" 
                : "text-destructive"
            }`}>
              {title.length}/60
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Longueur description</span>
            <span className={`font-medium ${
              description.length >= 120 && description.length <= 160 
                ? "text-primary" 
                : "text-destructive"
            }`}>
              {description.length}/160
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
