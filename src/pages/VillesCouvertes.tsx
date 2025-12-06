import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { UniversalSEO } from "@/components/seo/UniversalSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import Breadcrumb from "@/components/Breadcrumb";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Search, ArrowRight, Layers } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface CityPage {
  id: string;
  nom: string;
  slug: string;
  departement: string;
  region: string;
  hero_image?: string;
}

const VillesCouvertes = () => {
  const [cities, setCities] = useState<CityPage[]>([]);
  const [filteredCities, setFilteredCities] = useState<CityPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCities();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredCities(
        cities.filter(
          (city) =>
            city.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
            city.departement.toLowerCase().includes(searchTerm.toLowerCase()) ||
            city.region.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredCities(cities);
    }
  }, [searchTerm, cities]);

  const fetchCities = async () => {
    try {
      const { data, error } = await supabase
        .from("city_pages")
        .select("*")
        .eq("statut", "published")
        .order("region", { ascending: true })
        .order("nom", { ascending: true });

      if (error) throw error;
      setCities((data || []) as CityPage[]);
      setFilteredCities((data || []) as CityPage[]);
    } catch (error) {
      console.error("Error fetching cities:", error);
    } finally {
      setLoading(false);
    }
  };

  const groupedByRegion = filteredCities.reduce((acc, city) => {
    if (!acc[city.region]) {
      acc[city.region] = [];
    }
    acc[city.region].push(city);
    return acc;
  }, {} as Record<string, CityPage[]>);

  return (
    <>
      <UniversalSEO 
        title="Villes Couvertes | Agence Web HDS - Présence Locale en France"
        description="Découvrez toutes les villes où notre agence web HDS intervient pour la création de sites internet et applications. Expertise locale partout en France."
      />
      <StructuredData type="organization" />
      
      <div className="min-h-screen bg-gradient-to-b from-navy-dark via-navy-medium to-navy-dark">
        <Header />
        <Breadcrumb />
        
        <main className="pt-32 pb-20">
          <div className="container mx-auto px-4">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary px-5 py-2.5 rounded-full mb-6 border border-primary/30">
                <MapPin className="h-4 w-4" />
                <span className="text-sm font-semibold">Présence Locale</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground mb-6 leading-tight">
                Nos <span className="bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent">Villes Couvertes</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                HDS intervient partout en France pour vos projets web. Découvrez nos pages dédiées par ville pour une expertise locale.
              </p>
              
              {/* Search Bar */}
              <div className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher une ville, un département ou une région..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-14 text-lg bg-card border-primary/20 focus:border-primary/40"
                  />
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 max-w-4xl mx-auto">
              <Card className="p-6 bg-gradient-to-br from-card to-navy-light border-primary/20 text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent mb-2">
                  {cities.length}
                </div>
                <div className="text-sm text-muted-foreground">Villes couvertes</div>
              </Card>
              <Card className="p-6 bg-gradient-to-br from-card to-navy-light border-primary/20 text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent mb-2">
                  {Object.keys(groupedByRegion).length}
                </div>
                <div className="text-sm text-muted-foreground">Régions</div>
              </Card>
              <Card className="p-6 bg-gradient-to-br from-card to-navy-light border-primary/20 text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent mb-2">
                  100%
                </div>
                <div className="text-sm text-muted-foreground">France couverte</div>
              </Card>
            </div>

            {/* Cities List */}
            {loading ? (
              <div className="space-y-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[1, 2, 3].map((j) => (
                        <Skeleton key={j} className="h-32" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredCities.length === 0 ? (
              <Card className="p-12 bg-gradient-to-br from-card to-navy-light border-primary/20 text-center">
                <MapPin className="h-16 w-16 mx-auto text-primary/30 mb-4" />
                <h3 className="text-xl font-bold text-foreground mb-2">Aucune ville trouvée</h3>
                <p className="text-muted-foreground mb-6">
                  Essayez avec un autre terme de recherche
                </p>
                <Button variant="outline" onClick={() => setSearchTerm("")}>
                  Réinitialiser la recherche
                </Button>
              </Card>
            ) : (
              <div className="space-y-12">
                {Object.entries(groupedByRegion).map(([region, cities]) => (
                  <div key={region}>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Layers className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-foreground">{region}</h2>
                        <p className="text-sm text-muted-foreground">{cities.length} ville{cities.length > 1 ? 's' : ''}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {cities.map((city) => (
                        <Link key={city.id} to={`/ville/${city.slug}`}>
                          <Card className="group h-full overflow-hidden bg-gradient-to-br from-card to-navy-light border-primary/20 hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                            {city.hero_image && (
                              <div className="relative h-40 overflow-hidden">
                                <img
                                  src={city.hero_image}
                                  alt={`Agence web ${city.nom}`}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/90 to-transparent" />
                              </div>
                            )}
                            <div className="p-6">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors mb-1">
                                    {city.nom}
                                  </h3>
                                  <Badge variant="outline" className="text-xs border-primary/30">
                                    {city.departement}
                                  </Badge>
                                </div>
                                <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                  <MapPin className="h-4 w-4 text-primary" />
                                </div>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-primary font-medium group-hover:gap-3 transition-all">
                                Voir la page
                                <ArrowRight className="h-4 w-4" />
                              </div>
                            </div>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default VillesCouvertes;
