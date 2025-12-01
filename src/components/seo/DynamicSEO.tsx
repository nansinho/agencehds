import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet-async";

interface SEOData {
  title?: string;
  description?: string;
  keywords?: string;
  og_image?: string;
  canonical_url?: string;
  robots?: string;
  schema_markup?: any;
}

const generateSchemaMarkup = (path: string, seoData?: SEOData) => {
  const baseUrl = "https://agencehds.fr";
  
  // Organization & LocalBusiness Schema (combiné pour SEO local)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${baseUrl}/#organization`,
    "name": "Agence HDS - Agence Web & Développement",
    "alternateName": "HDS Agency",
    "url": baseUrl,
    "logo": {
      "@type": "ImageObject",
      "url": `${baseUrl}/logo-official.svg`,
      "width": 250,
      "height": 60
    },
    "image": `${baseUrl}/logo-official.svg`,
    "description": "Agence digitale créative spécialisée en développement web avec IA, création de sites sur mesure et solutions digitales innovantes",
    "email": "contact@agencehds.fr",
    "telephone": "+33123456789",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "123 Rue de l'Innovation",
      "addressLocality": "Paris",
      "postalCode": "75001",
      "addressCountry": "FR"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 48.8566,
      "longitude": 2.3522
    },
    "priceRange": "€€",
    "openingHours": "Mo-Fr 09:00-18:00",
    "areaServed": {
      "@type": "Country",
      "name": "France"
    },
    "sameAs": [
      // Ajoutez vos réseaux sociaux ici
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+33123456789",
      "contactType": "customer service",
      "email": "contact@agencehds.fr",
      "availableLanguage": ["French", "English"]
    }
  };

  // WebSite Schema
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    "url": baseUrl,
    "name": "Agence HDS",
    "description": "Agence digitale créative spécialisée en développement web avec IA",
    "publisher": {
      "@id": `${baseUrl}/#organization`
    },
    "inLanguage": "fr-FR"
  };

  // WebPage Schema
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${baseUrl}${path}#webpage`,
    "url": `${baseUrl}${path}`,
    "name": seoData?.title || "Agence HDS",
    "description": seoData?.description || "Agence digitale créative",
    "isPartOf": {
      "@id": `${baseUrl}/#website`
    },
    "about": {
      "@id": `${baseUrl}/#organization`
    },
    "inLanguage": "fr-FR"
  };

  return [organizationSchema, websiteSchema, webPageSchema];
};

export const DynamicSEO = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const { data: seoData } = useQuery({
    queryKey: ["seo-settings", currentPath],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("*")
        .eq("page_path", currentPath)
        .maybeSingle();
      
      if (error && error.code !== "PGRST116") throw error;
      return data as SEOData | null;
    },
  });

  const defaultTitle = "Agence HDS - Sites Web avec IA | Agence Digitale Créative";
  const defaultDescription = "Créez des sites web intelligents propulsés par l'IA avec Agence HDS. Spécialisés en développement web avec intelligence artificielle, branding, UI/UX design et marketing digital.";
  const defaultOgImage = "https://lovable.dev/opengraph-image-p98pqg.png";

  const title = seoData?.title || defaultTitle;
  const description = seoData?.description || defaultDescription;
  const keywords = seoData?.keywords || "développement web, IA, intelligence artificielle, agence digitale, design, marketing";
  const ogImage = seoData?.og_image || defaultOgImage;
  const canonical = seoData?.canonical_url || `${window.location.origin}${currentPath}`;
  const robots = seoData?.robots || "index,follow";

  const schemaMarkups = generateSchemaMarkup(currentPath, seoData || undefined);

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonical} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonical} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Schema.org Markup */}
      {schemaMarkups.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}

      {/* Custom Schema Markup from Database */}
      {seoData?.schema_markup && (
        <script type="application/ld+json">
          {JSON.stringify(seoData.schema_markup)}
        </script>
      )}
    </Helmet>
  );
};
