import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import PageHero from "@/components/PageHero";
import { StructuredData } from "@/components/seo/StructuredData";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, Phone, Mail, MapPin, Loader2, Globe, Zap } from "lucide-react";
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
    let cleaned = content
      .replace(/```html\s*/gi, "")
      .replace(/```\s*/g, "")
      .replace(/^\s*html\s*/gim, "");
    cleaned = cleaned.replace(/style="[^"]*"/gi, "");
    return cleaned;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <main className="pt-20">
          <div className="container mx-auto px-4 py-16">
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !page) {
    return (
      <div className="min-h-screen bg-navy-dark">
        <Header />
        <Breadcrumb />
        <main className="pt-20">
          <div className="container mx-auto px-4 py-16 text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Page non trouvée</h1>
            <p className="text-gray-400 mb-8">Cette page service n'existe pas ou n'est pas encore publiée.</p>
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
    <div className="min-h-screen bg-navy-dark overflow-x-hidden">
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
        <meta property="og:site_name" content="HDS Agency" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.meta_title} />
        <meta name="twitter:description" content={page.meta_description} />
        {page.hero_image && <meta property="og:image" content={page.hero_image} />}
        {page.hero_image && <meta name="twitter:image" content={page.hero_image} />}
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
        type="localBusiness"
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
      <Breadcrumb />
      
      <PageHero
        title={{ white: page.service_name.split(' ').slice(0, -1).join(' '), gradient: page.city_name }}
        subtitle={page.meta_description}
        icon={<Globe className="w-16 h-16 text-primary" />}
      />

      {/* Content Section */}
      <section className="py-20 bg-navy-dark">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="bg-navy-medium border-navy-light overflow-hidden">
              <CardContent className="p-8 md:p-12">
                <div 
                  className="prose prose-lg prose-invert max-w-none
                    prose-headings:text-white prose-headings:font-bold
                    prose-h2:text-3xl prose-h2:mt-10 prose-h2:mb-6 prose-h2:text-primary
                    prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-white
                    prose-p:text-gray-300 prose-p:leading-relaxed
                    prose-li:text-gray-300
                    prose-strong:text-white
                    prose-ul:text-gray-300
                    prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cleanContent(page.contenu)) }}
                />
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      {faqItems.length > 0 && (
        <section className="py-20 bg-navy-medium">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Questions <span className="text-gradient">Fréquentes</span>
                </h2>
                <p className="text-gray-400 max-w-2xl mx-auto">
                  Tout ce que vous devez savoir sur nos services à {page.city_name}
                </p>
              </div>
              <div className="max-w-3xl mx-auto">
                <Accordion type="single" collapsible className="space-y-4">
                  {faqItems.map((item, index) => (
                    <AccordionItem
                      key={index}
                      value={`faq-${index}`}
                      className="bg-navy-dark border border-navy-light rounded-xl px-6"
                    >
                      <AccordionTrigger className="text-white hover:text-primary text-left py-5">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-400 pb-5">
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
      <section className="py-20 bg-navy-dark relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-teal-500/10" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="max-w-3xl mx-auto">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/20 flex items-center justify-center">
                <Zap className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Prêt à lancer votre projet à <span className="text-gradient">{page.city_name}</span> ?
              </h2>
              <p className="text-gray-400 mb-8 text-lg">
                Contactez notre équipe pour discuter de votre projet et obtenir un devis personnalisé.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/50 transition-all">
                  <Link to="/contact">
                    <Mail className="mr-2 h-5 w-5" />
                    Nous contacter
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="border-primary/50 text-white hover:bg-primary/10">
                  <Link to="/tarifs">
                    Voir nos tarifs
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ServiceLocalPage;
