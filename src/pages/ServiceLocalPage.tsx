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
import { ArrowRight, CheckCircle2, Phone, Mail, MapPin, Loader2, Globe, Zap, Star, Clock, Rocket, Code, Palette } from "lucide-react";
import { motion } from "framer-motion";
import DOMPurify from "dompurify";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Import reusable components
import ProcessSection from "@/components/pages/ProcessSection";
import TestimonialsCarousel from "@/components/pages/TestimonialsCarousel";
import CTASection from "@/components/pages/CTASection";

interface ServicePage {
  id: string;
  service_type: string;
  service_name: string;
  city_name: string;
  city_slug: string;
  slug: string;
  meta_title: string;
  meta_description: string;
  contenu: string;
  hero_image?: string | null;
  keywords?: string[] | null;
  faq?: any;
}

const ServiceLocalPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<ServicePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetchPage();
  }, [slug]);

  const fetchPage = async () => {
    try {
      const { data, error } = await supabase
        .from("service_pages")
        .select("*")
        .eq("slug", slug)
        .eq("statut", "published")
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setPage(data as ServicePage);
      }
    } catch (error) {
      console.error("Error fetching service page:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const cleanContent = (content: string): string => {
    if (!content) return "";
    return content
      .replace(/```html\s*/gi, "")
      .replace(/```\s*/g, "")
      .replace(/^\s*html\s*/gim, "")
      .replace(/style="[^"]*"/gi, "")
      .replace(/class="[^"]*"/gi, "");
  };

  const getServiceIcon = (serviceType: string) => {
    const icons: Record<string, typeof Globe> = {
      "creation-site": Globe,
      "ecommerce": Rocket,
      "refonte": Palette,
      "application-web": Code,
      "maintenance": Zap,
      "referencement": Star,
    };
    return icons[serviceType] || Globe;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-32">
          <div className="container mx-auto px-4 py-16">
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !page) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-32">
          <div className="container mx-auto px-4 py-16 text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Globe className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">Page non trouvée</h1>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Cette page service n'existe pas ou n'est pas encore publiée.
            </p>
            <Button asChild className="bg-primary hover:bg-primary/90">
              <Link to="/services">Voir nos services</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const faqItems = Array.isArray(page.faq) ? page.faq : [];
  const ServiceIcon = getServiceIcon(page.service_type);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://agencehds.fr/" },
      { "@type": "ListItem", "position": 2, "name": "Services", "item": "https://agencehds.fr/services" },
      { "@type": "ListItem", "position": 3, "name": page.service_name, "item": `https://agencehds.fr/services/${page.slug}` }
    ]
  };

  const faqSchema = faqItems.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": { "@type": "Answer", "text": item.answer }
    }))
  } : null;

  const stats = [
    { value: "11+", label: "Années d'expérience" },
    { value: "200+", label: "Projets réalisés" },
    { value: "98%", label: "Clients satisfaits" },
  ];

  const features = [
    "Design sur mesure et responsive",
    "SEO optimisé dès le départ",
    "Support et maintenance inclus",
    "Technologies modernes",
  ];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Helmet>
        <title>{page.meta_title}</title>
        <meta name="description" content={page.meta_description} />
        <meta name="robots" content="index, follow" />
        {page.keywords && page.keywords.length > 0 && (
          <meta name="keywords" content={page.keywords.join(", ")} />
        )}
        <link rel="canonical" href={`https://agencehds.fr/services/${page.slug}`} />
        <meta property="og:title" content={page.meta_title} />
        <meta property="og:description" content={page.meta_description} />
        <meta property="og:url" content={`https://agencehds.fr/services/${page.slug}`} />
        <meta property="og:type" content="website" />
        {page.hero_image && <meta property="og:image" content={page.hero_image} />}
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
      </Helmet>

      <StructuredData
        type="localBusiness"
        data={{
          name: `HDS Agency - ${page.service_name}`,
          description: page.meta_description,
          url: `https://agencehds.fr/services/${page.slug}`,
          address: {
            streetAddress: page.city_name,
            addressLocality: page.city_name,
            addressRegion: "Provence-Alpes-Côte d'Azur",
            addressCountry: "FR"
          }
        }}
      />

      <Header />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 pt-24">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className="text-muted-foreground hover:text-primary">Accueil</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/services" className="text-muted-foreground hover:text-primary">Services</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-foreground">{page.service_name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center pt-16 pb-20 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-background" />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-primary/30 via-primary/20 to-transparent rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.15, 0.1, 0.15] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-primary/20 via-primary/10 to-transparent rounded-full blur-3xl"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.3)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.3)_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-30" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-full"
              >
                <MapPin className="h-4 w-4" />
                <span className="text-sm font-medium">{page.city_name}</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground leading-[1.1]"
              >
                {page.service_name.split(' ').slice(0, -2).join(' ')}{" "}
                <span className="text-gradient">{page.service_name.split(' ').slice(-2).join(' ')}</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-muted-foreground leading-relaxed"
              >
                {page.meta_description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap gap-4"
              >
                {features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>{feature}</span>
                  </div>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap gap-4 pt-4"
              >
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90 h-14 px-8">
                  <Link to="/contact">
                    Demander un devis gratuit
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-14 px-8">
                  <Link to="/projets">Voir nos réalisations</Link>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="grid grid-cols-3 gap-8 pt-8 border-t border-border"
              >
                {stats.map((stat, i) => (
                  <div key={i}>
                    <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right Visual */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-border">
                {page.hero_image ? (
                  <img src={page.hero_image} alt={page.service_name} className="w-full h-[500px] object-cover" />
                ) : (
                  <div className="w-full h-[500px] bg-gradient-to-br from-secondary via-card to-secondary flex items-center justify-center">
                    <div className="text-center p-8">
                      <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-primary/20 flex items-center justify-center">
                        <ServiceIcon className="w-12 h-12 text-primary" />
                      </div>
                      <h3 className="text-2xl font-bold text-foreground mb-2">{page.service_name}</h3>
                      <p className="text-muted-foreground">Expert à {page.city_name}</p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex items-center gap-3 text-foreground">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <span className="font-medium">Expert à {page.city_name}</span>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
                className="absolute -bottom-6 -right-6 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-6 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <Clock className="h-6 w-6" />
                  <div>
                    <div className="font-bold text-lg">Devis en 24h</div>
                    <div className="text-sm text-primary-foreground/80">Réponse garantie</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      {page.contenu && (
        <section className="py-24 bg-secondary/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
                En Détail
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-foreground">
                {page.service_name}
              </h2>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="bg-card border-border max-w-5xl mx-auto">
                <CardContent className="p-8 md:p-12">
                  <div 
                    className="prose prose-lg max-w-none
                      prose-headings:text-foreground prose-headings:font-bold
                      prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-6 prose-h2:text-primary prose-h2:border-b prose-h2:border-border prose-h2:pb-3
                      prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-foreground
                      prose-p:text-muted-foreground prose-p:leading-relaxed
                      prose-li:text-muted-foreground
                      prose-strong:text-foreground
                      prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                      prose-ul:space-y-2 prose-ul:my-5"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cleanContent(page.contenu)) }}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>
      )}

      {/* Process Section */}
      <ProcessSection />

      {/* FAQ Section */}
      {faqItems.length > 0 && (
        <section className="py-24 bg-secondary/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
                FAQ
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Questions <span className="text-gradient">Fréquentes</span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Tout ce que vous devez savoir sur nos services à {page.city_name}
              </p>
            </motion.div>
            
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="space-y-4">
                {faqItems.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <AccordionItem
                      value={`faq-${index}`}
                      className="bg-card border border-border rounded-xl px-6"
                    >
                      <AccordionTrigger className="text-foreground hover:text-primary text-left py-5 font-semibold">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <TestimonialsCarousel cityName={page.city_name} />

      {/* CTA Section */}
      <CTASection cityName={page.city_name} variant="gradient" />

      <Footer />
    </div>
  );
};

export default ServiceLocalPage;
