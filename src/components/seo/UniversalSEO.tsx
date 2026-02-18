import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { pageSeo, seoConfig, organizationSchema, websiteSchema } from "@/lib/seo-config";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: string;
  noindex?: boolean;
  keywords?: string[];
  article?: {
    publishedTime?: string;
    author?: string;
    tags?: string[];
  };
}

// Pages that should not be indexed
const noIndexPaths = ['/login', '/auth', '/client-login', '/client-dashboard', '/security-settings', '/admin'];

const getDefaultSEO = (path: string): SEOProps & { keywords?: string[] } => {
  const baseUrl = seoConfig.siteUrl;

  // Check for exact match first
  if (pageSeo[path]) {
    return {
      title: pageSeo[path].title,
      description: pageSeo[path].description,
      keywords: pageSeo[path].keywords,
      image: `${baseUrl}${seoConfig.defaultImage}`,
    };
  }

  // Fallback
  return {
    title: "Agence HDS — Création de Sites Internet & Applications Web",
    description: "Agence web créative à Aix-en-Provence. Création de sites internet, applications web, e-commerce et solutions digitales sur mesure.",
    image: `${baseUrl}${seoConfig.defaultImage}`,
    keywords: [],
  };
};

const generateSchemaMarkup = (path: string, seoProps: SEOProps) => {
  const baseUrl = seoConfig.siteUrl;

  // WebPage Schema
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": seoProps.type === "article" ? "Article" : "WebPage",
    "@id": `${baseUrl}${path}#webpage`,
    "url": `${baseUrl}${path}`,
    "name": seoProps.title,
    "description": seoProps.description,
    "image": seoProps.image,
    "isPartOf": {
      "@id": `${baseUrl}/#website`
    },
    "about": {
      "@id": `${baseUrl}/#organization`
    },
    "inLanguage": "fr-FR",
    ...(seoProps.article && {
      "datePublished": seoProps.article.publishedTime,
      "author": {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`
      },
      "publisher": {
        "@id": `${baseUrl}/#organization`
      },
      "keywords": seoProps.article.tags?.join(", "),
    })
  };

  return [organizationSchema, websiteSchema, webPageSchema];
};

export const UniversalSEO = ({ title, description, image, type = "website", noindex, keywords, article }: SEOProps) => {
  const location = useLocation();
  const defaultSEO = getDefaultSEO(location.pathname);

  const finalTitle = title || defaultSEO.title || "Agence HDS";
  const finalDescription = description || defaultSEO.description || "Agence web créative à Aix-en-Provence";
  const finalImage = image || defaultSEO.image || `${seoConfig.siteUrl}${seoConfig.defaultImage}`;
  const finalType = type || "website";
  const finalKeywords = keywords || defaultSEO.keywords || [];
  const canonical = `${seoConfig.siteUrl}${location.pathname}`;

  // Determine if this page should be noindex
  const shouldNoIndex = noindex || noIndexPaths.some(p => location.pathname.startsWith(p));
  const robotsContent = shouldNoIndex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large";

  const schemas = generateSchemaMarkup(location.pathname, {
    title: finalTitle,
    description: finalDescription,
    image: finalImage,
    type: finalType,
    article
  });

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{finalTitle}</title>
      <meta name="title" content={finalTitle} />
      <meta name="description" content={finalDescription} />
      {finalKeywords.length > 0 && (
        <meta name="keywords" content={finalKeywords.join(', ')} />
      )}
      <meta name="robots" content={robotsContent} />
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:type" content={finalType} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:locale" content={seoConfig.locale} />
      <meta property="og:site_name" content={seoConfig.siteName} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonical} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={finalImage} />

      {/* Article specific meta tags */}
      {article && (
        <>
          {article.publishedTime && (
            <meta property="article:published_time" content={article.publishedTime} />
          )}
          {article.author && (
            <meta property="article:author" content={article.author} />
          )}
          {article.tags?.map(tag => (
            <meta key={tag} property="article:tag" content={tag} />
          ))}
        </>
      )}

      {/* Schema.org Markup */}
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};
