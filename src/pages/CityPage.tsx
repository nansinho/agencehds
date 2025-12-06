import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { StructuredData } from "@/components/seo/StructuredData";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Import new premium components
import CityHeroSection from "@/components/pages/CityHeroSection";
import ServicesGrid from "@/components/pages/ServicesGrid";
import WhyChooseUs from "@/components/pages/WhyChooseUs";
import ProcessSection from "@/components/pages/ProcessSection";
import TestimonialsCarousel from "@/components/pages/TestimonialsCarousel";
import ContentSection from "@/components/pages/ContentSection";
import CTASection from "@/components/pages/CTASection";

interface City {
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
  const [city, setCity] = useState<City | null>(null);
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
        <div className="min-h-screen pt-32 pb-20 bg-background">
          <div className="container mx-auto px-4 space-y-8">
            <Skeleton className="h-12 w-3/4 bg-secondary" />
            <Skeleton className="h-[500px] w-full bg-secondary rounded-3xl" />
            <div className="grid md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-48 bg-secondary rounded-2xl" />
              ))}
            </div>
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
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-6 p-8">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center">
              <MapPin className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground">Ville non trouvée</h1>
            <p className="text-muted-foreground max-w-md">
              Cette page ville n'existe pas ou n'est pas encore disponible.
            </p>
            <Button asChild size="lg" className="mt-4">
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
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://agencehds.fr/ville/${city.slug}`} />
        {city.hero_image && <meta property="og:image" content={city.hero_image} />}
        <link rel="canonical" href={`https://agencehds.fr/ville/${city.slug}`} />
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
      
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Header />
        
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 pt-24">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">Accueil</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-border" />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/villes-couvertes" className="text-muted-foreground hover:text-primary transition-colors">Villes</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-border" />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-foreground font-medium">{city.nom}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Hero Section */}
        <CityHeroSection
          cityName={city.nom}
          departement={city.departement}
          region={city.region}
          heroImage={city.hero_image}
        />

        {/* Services Grid */}
        <ServicesGrid cityName={city.nom} />

        {/* Why Choose Us */}
        <WhyChooseUs cityName={city.nom} />

        {/* Process Section */}
        <ProcessSection />

        {/* Testimonials */}
        <TestimonialsCarousel cityName={city.nom} />

        {/* Dynamic Content */}
        {city.contenu && (
          <ContentSection
            content={city.contenu}
            title={`Découvrez ${city.nom}`}
          />
        )}

        {/* CTA Section */}
        <CTASection cityName={city.nom} variant="gradient" />

        <Footer />
      </div>
    </>
  );
};

export default CityPage;
