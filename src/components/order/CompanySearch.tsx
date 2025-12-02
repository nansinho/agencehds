import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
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
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Recherche en temps réel avec debounce et filtrage strict
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortControllerRef.current) abortControllerRef.current.abort();

    const trimmedSearch = searchTerm.trim();
    if (!trimmedSearch || trimmedSearch.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    debounceRef.current = setTimeout(async () => {
      abortControllerRef.current = new AbortController();
      
      try {
        const allResults: any[] = [];
        const seenSirens = new Set<string>();
        const searchLower = trimmedSearch.toLowerCase();
        
        // Stratégies de recherche multiples pour maximiser les résultats
        const searchQueries = new Set<string>();
        
        // 1. Terme complet (même avec mots courts)
        searchQueries.add(trimmedSearch);
        
        // 2. Terme sans espaces (ex: "pointp" pour "point p")
        const noSpaces = trimmedSearch.replace(/\s+/g, '');
        if (noSpaces.length >= 3) {
          searchQueries.add(noSpaces);
        }
        
        // 3. Mots individuels de 3+ caractères
        const words = trimmedSearch.split(/\s+/).filter(w => w.length >= 3);
        words.forEach(word => searchQueries.add(word));
        
        // Exécuter les recherches en parallèle (max 5 requêtes)
        const queries = Array.from(searchQueries).slice(0, 5);
        if (queries.length === 0) {
          // Fallback: utiliser le terme tel quel
          queries.push(trimmedSearch);
        }
        
        const searchPromises = queries.map(query =>
          fetch(
            `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(query)}&per_page=25&page=1`,
            { signal: abortControllerRef.current!.signal }
          ).then(res => res.ok ? res.json() : { results: [] }).catch(() => ({ results: [] }))
        );
        
        const responses = await Promise.all(searchPromises);
        
        // Collecter tous les résultats uniques
        responses.forEach(data => {
          (data.results || []).forEach((result: any) => {
            if (!seenSirens.has(result.siren)) {
              seenSirens.add(result.siren);
              allResults.push(result);
            }
          });
        });
        
        // FILTRAGE: TOUS les mots de recherche doivent être présents dans le nom
        const searchWords = searchLower.split(/\s+/).filter(w => w.length >= 1);
        const filteredResults = allResults.filter(result => {
          const companyName = (result.nom_complet || '').toLowerCase();
          // Chaque mot de recherche doit apparaître dans le nom
          return searchWords.every(word => companyName.includes(word));
        });
        
        // Trier par pertinence (correspondance exacte d'abord, puis par position)
        filteredResults.sort((a, b) => {
          const nameA = (a.nom_complet || '').toLowerCase();
          const nameB = (b.nom_complet || '').toLowerCase();
          // Priorité à la correspondance exacte du terme complet
          const exactA = nameA.includes(searchLower) ? 0 : 1;
          const exactB = nameB.includes(searchLower) ? 0 : 1;
          if (exactA !== exactB) return exactA - exactB;
          // Puis par position du premier mot
          return nameA.indexOf(searchWords[0]) - nameB.indexOf(searchWords[0]);
        });
        
        setResults(filteredResults.slice(0, 15));
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error("Error searching companies:", error);
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [searchTerm]);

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
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </div>
          <Input
            id="companySearch"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tapez le nom de l'entreprise ou SIRET..."
            className="pl-10 bg-background border-border text-foreground h-12"
            autoComplete="off"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Minimum 3 caractères - recherche automatique sur nom ou SIRET
        </p>
      </div>

      {results.length > 0 && (
        <div className="space-y-2 max-h-72 overflow-y-auto border border-border rounded-lg p-2 bg-card/50">
          {results.map((result, index) => (
            <Card
              key={index}
              className="p-3 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all bg-card border-border"
              onClick={() => handleSelect(result)}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                  <Building2 className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-sm leading-tight">
                    {result.nom_complet || result.nom_raison_sociale}
                  </div>
                  <div className="text-xs text-primary font-mono mt-0.5">
                    SIRET: {result.siege?.siret || result.siret}
                  </div>
                  {result.siege && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {result.siege.libelle_commune} ({result.siege.code_postal})
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {searchTerm.trim().length >= 3 && !loading && results.length === 0 && (
        <div className="text-center py-4 text-muted-foreground text-sm">
          Aucune entreprise trouvée pour "{searchTerm}"
        </div>
      )}
    </div>
  );
};
