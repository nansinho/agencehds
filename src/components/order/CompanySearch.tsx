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

  // Recherche en temps réel avec debounce et stratégie multi-requêtes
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
        
        // Extraire tous les mots de 3+ caractères pour le scoring
        const searchWords = trimmedSearch.toLowerCase().split(/\s+/).filter(w => w.length >= 3);
        
        // Stratégie de recherche: terme complet + mots individuels + sans espaces
        const searchQueries = new Set([trimmedSearch]);
        searchWords.forEach(word => searchQueries.add(word));
        // Aussi essayer sans espaces pour les noms composés
        if (searchWords.length > 1) {
          searchQueries.add(searchWords.join(''));
        }
        
        // Exécuter les recherches en parallèle (max 4 requêtes)
        const queries = Array.from(searchQueries).slice(0, 4);
        const searchPromises = queries.map(query =>
          fetch(
            `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(query)}&per_page=20&page=1`,
            { signal: abortControllerRef.current!.signal }
          ).then(res => res.ok ? res.json() : { results: [] }).catch(() => ({ results: [] }))
        );
        
        const responses = await Promise.all(searchPromises);
        
        // Fusionner les résultats sans doublons
        responses.forEach(data => {
          (data.results || []).forEach((result: any) => {
            if (!seenSirens.has(result.siren)) {
              seenSirens.add(result.siren);
              allResults.push(result);
            }
          });
        });
        
        // Scoring intelligent: prioriser les résultats contenant TOUS les termes recherchés
        allResults.forEach(result => {
          const companyName = (result.nom_complet || '').toLowerCase();
          const siret = (result.siege?.siret || result.siret || '').toLowerCase();
          
          let score = 0;
          searchWords.forEach(word => {
            // +100 points si le nom contient le mot (même partiellement)
            if (companyName.includes(word)) score += 100;
            // +50 points si le SIRET contient le terme
            if (siret.includes(word)) score += 50;
          });
          
          // Bonus si le terme exact complet est trouvé
          if (companyName.includes(trimmedSearch.toLowerCase())) score += 200;
          
          result._matchScore = score;
        });
        
        // Trier par score et garder les meilleurs résultats
        allResults.sort((a, b) => b._matchScore - a._matchScore);
        setResults(allResults.filter(r => r._matchScore > 0).slice(0, 15));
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
