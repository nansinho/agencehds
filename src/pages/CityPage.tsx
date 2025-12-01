import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DynamicSEO } from "@/components/seo/DynamicSEO";
import { StructuredData } from "@/components/seo/StructuredData";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink, MapPin, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface CityPage {
  id: string;
  nom: string;
  slug: string;
  departement: string;
  region: string;
  code_postal?: string;
  contenu: string;
  meta_title: string;
  meta_description: string;
  liens_externes: any;
  hero_image?: string;
  service_images?: any;
}

const CityPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [city, setCity] = useState<CityPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetchCity();
  }, [slug]);

  const fetchCity = async () => {
    try {
      const { data, error } = await supabase
        .from("city_pages")
        .select("*")
        .eq("slug", slug)
        .eq("statut", "published")
        .single();

      if (error || !data) {
        setNotFound(true);
      } else {
        setCity(data);
      }
    } catch (error) {
      console.error("Error fetching city:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen pt-32 pb-20 bg-navy-dark">
          <div className="container mx-auto px-4 space-y-8">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (notFound || !city) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center bg-navy-dark text-white">
          <div className="text-center space-y-4">
            <MapPin className="h-16 w-16 mx-auto text-primary" />
            <h1 className="text-4xl font-bold">Ville non trouvée</h1>
            <p className="text-gray-400">Cette page ville n'existe pas ou n'est pas encore disponible.</p>
            <Button asChild>
              <Link to="/">Retour à l'accueil</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{city.meta_title}</title>
        <meta name="description" content={city.meta_description} />
        <meta property="og:title" content={city.meta_title} />
        <meta property="og:description" content={city.meta_description} />
      </Helmet>
      <StructuredData type="localBusiness" data={{
        name: `Agence Web HDS - ${city.nom}`,
        address: {
          addressLocality: city.nom,
          addressRegion: city.region,
          postalCode: city.code_postal || "",
          addressCountry: "FR"
        }
      }} />
      
      <div className="min-h-screen bg-navy-dark">
        <Header />
        
        <main className="pt-32 pb-20">
          <div className="container mx-auto px-4">
            {/* Breadcrumb */}
            <Breadcrumb className="mb-8">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/" className="text-gray-400 hover:text-white">Accueil</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-gray-600" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-white">Agence Web {city.nom}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {/* Hero Image Section */}
            {city.hero_image && (
              <div className="mb-12 rounded-2xl overflow-hidden">
                <img 
                  src={city.hero_image} 
                  alt={`Agence Web ${city.nom}`}
                  className="w-full h-64 md:h-96 object-cover"
                />
              </div>
            )}

            {/* Hero Header */}
            <div className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
                <MapPin className="h-4 w-4" />
                <span className="text-sm font-medium">{city.departement} • {city.region}</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
                Agence Web à <span className="text-gradient">{city.nom}</span>
              </h1>
            </div>

            {/* Main Content */}
            <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {/* Content Column */}
              <div className="lg:col-span-2">
                <Card className="p-8 bg-navy-light/50 border-border text-white">
                  <div 
                    className="prose prose-invert prose-lg max-w-none"
                    dangerouslySetInnerHTML={{ __html: city.contenu }}
                  />
                </Card>

                {/* Internal Links */}
                <Card className="mt-8 p-6 bg-navy-light/50 border-border">
                  <h2 className="text-2xl font-bold text-white mb-4">Nos Services</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Link to="/services" className="flex items-center gap-3 p-4 rounded-lg bg-navy-dark/50 hover:bg-navy-dark transition-colors group">
                      <ArrowRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                      <span className="text-white font-medium">Découvrir nos services</span>
                    </Link>
                    <Link to="/tarifs" className="flex items-center gap-3 p-4 rounded-lg bg-navy-dark/50 hover:bg-navy-dark transition-colors group">
                      <ArrowRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                      <span className="text-white font-medium">Voir nos tarifs</span>
                    </Link>
                    <Link to="/projets" className="flex items-center gap-3 p-4 rounded-lg bg-navy-dark/50 hover:bg-navy-dark transition-colors group">
                      <ArrowRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                      <span className="text-white font-medium">Portfolio de projets</span>
                    </Link>
                    <Link to="/contact" className="flex items-center gap-3 p-4 rounded-lg bg-navy-dark/50 hover:bg-navy-dark transition-colors group">
                      <ArrowRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />
                      <span className="text-white font-medium">Nous contacter</span>
                    </Link>
                  </div>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* CTA Card */}
                <Card className="p-6 bg-gradient-to-br from-primary to-primary-dark border-0">
                  <h3 className="text-xl font-bold text-white mb-3">
                    Un projet web à {city.nom} ?
                  </h3>
                  <p className="text-white/90 mb-4 text-sm">
                    Contactez-nous pour un devis gratuit et personnalisé.
                  </p>
                  <Button asChild className="w-full bg-white text-primary hover:bg-white/90">
                    <Link to="/contact">Demander un devis</Link>
                  </Button>
                </Card>

                {/* External Links */}
                {city.liens_externes && city.liens_externes.length > 0 && (
                  <Card className="p-6 bg-navy-light/50 border-border">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <ExternalLink className="h-5 w-5 text-primary" />
                      Liens utiles - {city.nom}
                    </h3>
                    <div className="space-y-3">
                      {city.liens_externes.map((lien, index) => (
                        <a
                          key={index}
                          href={lien.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 rounded-lg bg-navy-dark/50 hover:bg-navy-dark transition-colors group"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-medium text-white group-hover:text-primary transition-colors">
                                {lien.nom}
                              </div>
                              <div className="text-sm text-gray-400 mt-1">
                                {lien.description}
                              </div>
                            </div>
                            <ExternalLink className="h-4 w-4 text-gray-400 flex-shrink-0 mt-1" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Info Card */}
                <Card className="p-6 bg-navy-light/50 border-border">
                  <h3 className="text-lg font-bold text-white mb-3">
                    À propos d'HDS
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Agence digitale spécialisée dans la création de sites web et applications sur mesure. Expertise React, WordPress, IA et solutions modernes.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default CityPage;