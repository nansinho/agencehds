import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { StructuredData } from "@/components/seo/StructuredData";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, Phone, Mail, MapPin, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import DOMPurify from "dompurify";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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
  hero_image?: string;
  keywords?: string[];
  faq?: { question: string; answer: string }[];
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
    let cleaned = content
      .replace(/```html\s*/gi, "")
      .replace(/```\s*/g, "")
      .replace(/^\s*html\s*/gim, "");
    cleaned = cleaned.replace(/style="[^"]*"/gi, "");
    return cleaned;
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background pt-20">
          <div className="container mx-auto px-4 py-16">
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (notFound || !page) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background pt-20">
          <div className="container mx-auto px-4 py-16 text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">Page non trouvée</h1>
            <p className="text-muted-foreground mb-8">Cette page service n'existe pas ou n'est pas encore publiée.</p>
            <Button asChild>
              <Link to="/services">Voir nos services</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const faqItems = Array.isArray(page.faq) ? page.faq : [];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Accueil",
        "item": "https://agencehds.fr/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Services",
        "item": "https://agencehds.fr/services"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": page.service_name,
        "item": `https://agencehds.fr/services/${page.slug}`
      }
    ]
  };

  const faqSchema = faqItems.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  } : null;

  return (
    <>
      <Helmet>
        <title>{page.meta_title}</title>
        <meta name="description" content={page.meta_description} />
        {page.keywords && page.keywords.length > 0 && (
          <meta name="keywords" content={page.keywords.join(", ")} />
        )}
        <link rel="canonical" href={`https://agencehds.fr/services/${page.slug}`} />
        <meta property="og:title" content={page.meta_title} />
        <meta property="og:description" content={page.meta_description} />
        <meta property="og:url" content={`https://agencehds.fr/services/${page.slug}`} />
        <meta property="og:type" content="website" />
        {page.hero_image && <meta property="og:image" content={page.hero_image} />}
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
        {faqSchema && (
          <script type="application/ld+json">
            {JSON.stringify(faqSchema)}
          </script>
        )}
      </Helmet>

      <StructuredData
        type="LocalBusiness"
        data={{
          name: `HDS Agency - ${page.service_name}`,
          description: page.meta_description,
          url: `https://agencehds.fr/services/${page.slug}`,
          telephone: "+33 6 XX XX XX XX",
          address: {
            streetAddress: page.city_name,
            addressLocality: page.city_name,
            addressRegion: "Provence-Alpes-Côte d'Azur",
            addressCountry: "FR"
          }
        }}
      />

      <Header />
      
      <main className="min-h-screen bg-background overflow-x-hidden">
        {/* Hero Section */}
        <section className="relative pt-24 pb-16 bg-gradient-to-br from-navy via-navy-light to-primary/20 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            {/* Breadcrumb */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8"
            >
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/" className="text-foreground/60 hover:text-primary transition-colors">
                        Accueil
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="text-foreground/40" />
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/services" className="text-foreground/60 hover:text-primary transition-colors">
                        Services
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="text-foreground/40" />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-primary font-medium">
                      {page.service_name}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl"
            >
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="text-primary font-medium">{page.city_name}</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                {page.service_name}
              </h1>
              <p className="text-xl text-foreground/70 mb-8 max-w-2xl">
                {page.meta_description}
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                  <Link to="/contact">
                    Demander un devis
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="border-foreground/20 hover:bg-foreground/5">
                  <Link to="/tarifs">
                    Voir nos tarifs
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="prose prose-lg prose-invert max-w-none
                prose-headings:text-foreground prose-headings:font-bold
                prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 prose-h2:text-primary
                prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
                prose-p:text-foreground/80 prose-p:leading-relaxed
                prose-li:text-foreground/80
                prose-strong:text-foreground
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cleanContent(page.contenu)) }}
            />
          </div>
        </section>

        {/* FAQ Section */}
        {faqItems.length > 0 && (
          <section className="py-16 bg-navy-light/30">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-3xl font-bold text-foreground mb-8 text-center">
                  Questions fréquentes
                </h2>
                <div className="max-w-3xl mx-auto">
                  <Accordion type="single" collapsible className="space-y-4">
                    {faqItems.map((item, index) => (
                      <AccordionItem
                        key={index}
                        value={`faq-${index}`}
                        className="bg-card border border-border/50 rounded-lg px-6"
                      >
                        <AccordionTrigger className="text-foreground hover:text-primary text-left">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-foreground/70">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-br from-primary/20 to-teal-500/20">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Prêt à lancer votre projet à {page.city_name} ?
              </h2>
              <p className="text-foreground/70 mb-8 max-w-2xl mx-auto">
                Contactez notre équipe pour discuter de votre projet et obtenir un devis personnalisé.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                  <Link to="/contact">
                    <Mail className="mr-2 h-5 w-5" />
                    Nous contacter
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="tel:+33600000000">
                    <Phone className="mr-2 h-5 w-5" />
                    Appeler
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default ServiceLocalPage;
