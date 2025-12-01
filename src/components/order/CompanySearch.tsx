import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Search, Building2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface CompanySearchProps {
  onCompanySelect: (company: {
    name: string;
    siret: string;
    address: string;
    postalCode: string;
    city: string;
  }) => void;
}

export const CompanySearch = ({ onCompanySelect }: CompanySearchProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const { toast } = useToast();

  const searchCompanies = async () => {
    if (!searchTerm || searchTerm.length < 3) {
      toast({
        title: "Recherche trop courte",
        description: "Veuillez saisir au moins 3 caractères",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // API Entreprise Data Gouv - Recherche d'entreprises françaises
      const response = await fetch(
        `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(searchTerm)}&per_page=5`
      );
      
      if (!response.ok) throw new Error("Erreur lors de la recherche");
      
      const data = await response.json();
      setResults(data.results || []);
      
      if (!data.results || data.results.length === 0) {
        toast({
          title: "Aucun résultat",
          description: "Aucune entreprise trouvée avec ce nom ou SIRET",
        });
      }
    } catch (error) {
      console.error("Error searching companies:", error);
      toast({
        title: "Erreur",
        description: "Impossible de rechercher les entreprises",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (result: any) => {
    const siret = result.siege?.siret || result.siret || "";
    const address = result.siege?.adresse || "";
    const postalCode = result.siege?.code_postal || "";
    const city = result.siege?.libelle_commune || "";
    
    onCompanySelect({
      name: result.nom_complet || result.nom_raison_sociale,
      siret: siret,
      address: address,
      postalCode: postalCode,
      city: city
    });
    setResults([]);
    setSearchTerm("");
    
    toast({
      title: "✓ Entreprise sélectionnée",
      description: `Les informations ont été automatiquement remplies`,
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="companySearch" className="text-foreground font-medium mb-2 block">
          Rechercher une entreprise française
        </Label>
        <div className="flex gap-2">
          <Input
            id="companySearch"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchCompanies()}
            placeholder="Nom de l'entreprise ou SIRET"
            className="flex-1 bg-background border-border text-foreground h-12"
          />
          <Button
            type="button"
            onClick={searchCompanies}
            disabled={loading}
            className="h-12 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Recherchez par nom d'entreprise ou numéro SIRET
        </p>
      </div>

      {results.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {results.map((result, index) => (
            <Card
              key={index}
              className="p-4 cursor-pointer hover:border-primary/40 transition-all bg-card border-border"
              onClick={() => handleSelect(result)}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Building2 className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground truncate">
                    {result.nom_complet || result.nom_raison_sociale}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    SIRET: {result.siege?.siret || result.siret}
                  </div>
                  {result.siege && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {result.siege.libelle_commune} ({result.siege.code_postal})
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
