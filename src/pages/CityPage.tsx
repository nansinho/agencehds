import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { StructuredData } from "@/components/seo/StructuredData";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, MapPin, ArrowRight, CheckCircle2, Phone, Mail, Rocket, Code, Palette, Zap, Shield, Star, Globe, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import DOMPurify from "dompurify";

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

  // Nettoyer le contenu HTML généré (retirer les backticks markdown, etc.)
  const cleanContent = (content: string): string => {
    if (!content) return "";
    
    // Retirer les balises ```html et ``` markdown
    let cleaned = content
      .replace(/```html\s*/gi, "")
      .replace(/```\s*/g, "")
      .replace(/^\s*html\s*/gim, "")
      // Retirer les styles inline qui cassent le thème
      .replace(/style="[^"]*"/gi, "")
      // Retirer les classes CSS inline
      .replace(/class="[^"]*"/gi, "")
      // Transformer les sections en divs avec classe pour styling
      .replace(/<section>/gi, '<div class="content-section">')
      .replace(/<\/section>/gi, '</div>');
    
    return cleaned;
  };

  const services = [
    { icon: Globe, title: "Sites Vitrines", desc: "Présentez votre activité avec élégance" },
    { icon: Rocket, title: "E-commerce", desc: "Vendez en ligne 24h/24" },
    { icon: Code, title: "Applications Web", desc: "Solutions sur mesure" },
    { icon: Palette, title: "Design UX/UI", desc: "Interfaces intuitives" },
  ];

  const benefits = [
    "Équipe locale et réactive",
    "Technologies modernes",
    "Support 7j/7",
    "Tarifs transparents",
    "SEO optimisé inclus",
    "Maintenance garantie",
  ];

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen pt-32 pb-20 bg-navy-dark">
          <div className="container mx-auto px-4 space-y-8">
            <Skeleton className="h-12 w-3/4 bg-navy-medium" />
            <Skeleton className="h-64 w-full bg-navy-medium" />
            <Skeleton className="h-32 w-full bg-navy-medium" />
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
      
      <div className="min-h-screen bg-navy-dark overflow-x-hidden">
        <Header />
        
        {/* Hero Section - Style moderne inspiré homepage */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          {/* Background effects */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-0 right-0 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-gradient-to-br from-primary via-blue-500 to-purple-500 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.15, 0.1, 0.15] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute bottom-0 left-0 w-[250px] md:w-[500px] h-[250px] md:h-[500px] bg-gradient-to-tr from-blue-600 via-primary to-cyan-500 rounded-full blur-3xl"
          />
          
          <div className="container mx-auto px-4 relative z-10 overflow-hidden">
            {/* Breadcrumb */}
            <Breadcrumb className="mb-8">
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

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Hero Content */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary px-4 py-2 rounded-full mb-6 border border-primary/30">
                  <MapPin className="h-4 w-4" />
                  <span className="text-sm font-semibold">{city.departement} • {city.region}</span>
                </div>
                
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground mb-6 leading-tight">
                  Votre <span className="bg-gradient-to-r from-primary to-teal-400 bg-clip-text text-transparent">Agence Web</span>
                  <br />à {city.nom}
                </h1>
                
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  Création de sites internet professionnels, applications web et solutions digitales sur mesure pour les entreprises de {city.nom} et ses environs.
                </p>

                <div className="flex flex-wrap gap-4">
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg shadow-primary/30">
                    <Link to="/contact">
                      Demander un devis gratuit
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
                    <Link to="/projets">
                      Voir nos réalisations
                    </Link>
                  </Button>
                </div>
              </motion.div>

              {/* Hero Image */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                {city.hero_image ? (
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-primary/20 border border-primary/20">
                    <img 
                      src={city.hero_image} 
                      alt={`Agence Web ${city.nom}`}
                      className="w-full h-[400px] object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/80 via-transparent to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="flex items-center gap-3 text-white">
                        <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                        <span className="font-semibold">Expert digital à {city.nom}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-navy-medium to-navy-light border border-primary/20 p-12">
                    <div className="text-center">
                      <Globe className="h-24 w-24 text-primary mx-auto mb-6" />
                      <h3 className="text-2xl font-bold text-foreground mb-2">Expertise Digitale</h3>
                      <p className="text-muted-foreground">Solutions web professionnelles</p>
                    </div>
                  </div>
                )}
                
                {/* Floating badge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                  className="absolute -bottom-4 -right-4 bg-gradient-to-r from-primary to-teal-500 text-white px-6 py-3 rounded-xl shadow-lg"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    <span className="font-semibold">Devis en 24h</span>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-20 bg-gradient-to-b from-navy-dark via-navy-medium/30 to-navy-dark">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Nos Services à <span className="text-gradient">{city.nom}</span>
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Une gamme complète de solutions digitales pour propulser votre entreprise
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {services.map((service, index) => (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-gradient-to-br from-navy-medium to-navy-light border-primary/20 p-6 h-full hover:border-primary/50 transition-all duration-300 group">
                    <div className="bg-primary/10 w-14 h-14 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <service.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-2">{service.title}</h3>
                    <p className="text-muted-foreground text-sm">{service.desc}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                  Pourquoi choisir HDS à <span className="text-gradient">{city.nom}</span> ?
                </h2>
                <p className="text-muted-foreground mb-8 text-lg">
                  Notre équipe d'experts vous accompagne dans tous vos projets digitaux avec une approche personnalisée et des résultats concrets.
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  {benefits.map((benefit, index) => (
                    <motion.div
                      key={benefit}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-foreground">{benefit}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <Card className="bg-gradient-to-br from-primary via-primary to-teal-500 border-0 p-8 shadow-2xl shadow-primary/30">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    Prêt à lancer votre projet ?
                  </h3>
                  <p className="text-white/90 mb-6">
                    Contactez-nous pour un devis gratuit et personnalisé. Notre équipe vous répond sous 24h.
                  </p>
                  <div className="space-y-4">
                    <Button asChild className="w-full bg-white text-primary hover:bg-white/90 font-semibold">
                      <Link to="/contact">
                        <Mail className="mr-2 h-5 w-5" />
                        Demander un devis gratuit
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full border-white/30 text-white hover:bg-white/10">
                      <a href="tel:+33612345678">
                        <Phone className="mr-2 h-5 w-5" />
                        Nous appeler
                      </a>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Content Section */}
        {city.contenu && (
          <section className="py-20 bg-navy-medium">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-12"
              >
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  En Savoir Plus sur <span className="text-gradient">{city.nom}</span>
                </h2>
              </motion.div>
              
              <Card className="bg-navy-dark border-navy-light overflow-hidden max-w-4xl mx-auto">
                <CardContent className="p-8 md:p-12">
                  <div 
                    className="prose prose-lg prose-invert max-w-none space-y-6
                      prose-headings:text-white prose-headings:font-bold
                      prose-h1:text-2xl prose-h1:md:text-3xl prose-h1:text-primary prose-h1:mt-8 prose-h1:mb-6 prose-h1:border-b prose-h1:border-primary/30 prose-h1:pb-4
                      prose-h2:text-xl prose-h2:md:text-2xl prose-h2:text-primary prose-h2:mt-10 prose-h2:mb-5 prose-h2:border-b prose-h2:border-primary/20 prose-h2:pb-3
                      prose-h3:text-lg prose-h3:md:text-xl prose-h3:text-white prose-h3:mt-8 prose-h3:mb-4
                      prose-p:text-gray-300 prose-p:leading-[1.9] prose-p:mb-6 prose-p:text-base
                      prose-ul:my-8 prose-ul:space-y-4 prose-ul:pl-0
                      prose-li:text-gray-300 prose-li:text-base prose-li:pl-8 prose-li:relative prose-li:list-none prose-li:leading-relaxed
                      prose-li:before:content-['✓'] prose-li:before:absolute prose-li:before:left-0 prose-li:before:text-primary prose-li:before:font-bold
                      prose-strong:text-white prose-strong:font-semibold
                      prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                      [&>*:first-child]:mt-0
                      [&_.content-section]:mb-10 [&_.content-section]:pb-6 [&_.content-section]:border-b [&_.content-section]:border-navy-light/30 [&_.content-section:last-child]:border-0"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cleanContent(city.contenu)) }}
                  />
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* External Links */}
        {city.liens_externes && city.liens_externes.length > 0 && (
          <section className="py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                  <ExternalLink className="h-6 w-6 text-primary" />
                  Liens utiles - {city.nom}
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {city.liens_externes.map((lien: any, index: number) => (
                    <motion.a
                      key={index}
                      href={lien.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.05 }}
                      className="group p-4 rounded-xl bg-navy-medium border border-primary/10 hover:border-primary/40 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {lien.nom}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {lien.description}
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0 transition-colors" />
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Internal Links CTA */}
        <section className="py-16 bg-gradient-to-r from-primary/5 via-navy-medium/50 to-primary/5">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-foreground mb-2">Découvrez HDS</h2>
              <p className="text-muted-foreground">Explorez notre expertise et nos réalisations</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[
                { to: "/services", label: "Nos services", icon: Zap },
                { to: "/tarifs", label: "Nos tarifs", icon: Shield },
                { to: "/projets", label: "Portfolio", icon: Rocket },
                { to: "/contact", label: "Contact", icon: Mail },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center justify-center gap-3 p-4 rounded-xl bg-navy-medium border border-primary/20 hover:border-primary/50 hover:bg-navy-light transition-all duration-300 group"
                >
                  <link.icon className="h-5 w-5 text-primary" />
                  <span className="text-foreground font-medium group-hover:text-primary transition-colors">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default CityPage;
