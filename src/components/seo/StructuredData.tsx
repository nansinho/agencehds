import { Helmet } from 'react-helmet-async';
import { organizationSchema, websiteSchema, faqSchema } from '@/lib/seo-config';

interface StructuredDataProps {
  type?: 'organization' | 'website' | 'localBusiness' | 'article' | 'breadcrumb' | 'service' | 'faq' | 'professionalService';
  data?: Record<string, any>;
}

// Informations centralisées de l'entreprise
const COMPANY_INFO = {
  name: 'Agence HDS',
  legalName: 'NANS HARUA',
  alternateName: 'Harua Digital Studio',
  url: 'https://agencehds.fr',
  logo: 'https://agencehds.fr/images/logos/logo-hds-2026-blanc.svg',
  image: 'https://agencehds.fr/images/nans-profile.png',
  description: 'Agence web créative à Aix-en-Provence spécialisée en création de sites internet, applications web, e-commerce et solutions digitales sur mesure.',
  email: 'contact@agencehds.fr',
  telephone: '+33624633054',
  foundingDate: '2014',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Gardanne',
    addressLocality: 'Gardanne',
    addressRegion: 'Provence-Alpes-Côte d\'Azur',
    postalCode: '13120',
    addressCountry: 'FR'
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 43.4553,
    longitude: 5.4695
  },
  sameAs: [
    'https://www.facebook.com/HaruaDesignSolutions',
    'https://www.linkedin.com/in/nans-harua/'
  ],
  priceRange: '€€',
  currenciesAccepted: 'EUR',
  paymentAccepted: 'Virement, Carte bancaire',
  openingHours: 'Mo-Fr 09:00-18:00',
  areaServed: [
    { '@type': 'City', name: 'Aix-en-Provence' },
    { '@type': 'City', name: 'Marseille' },
    { '@type': 'City', name: 'Gardanne' },
    { '@type': 'Country', name: 'France' }
  ],
  founder: {
    '@type': 'Person',
    name: 'Nans Harua',
    jobTitle: 'Fondateur & Développeur Web',
    url: 'https://www.linkedin.com/in/nans-harua/'
  },
  knowsAbout: [
    'Développement web',
    'React',
    'Next.js',
    'E-commerce',
    'Intelligence artificielle',
    'SEO',
    'Applications web',
    'Sites internet',
    'Design UI/UX',
    'Branding'
  ]
};

export const StructuredData = ({ type = 'organization', data = {} }: StructuredDataProps) => {
  const getStructuredData = () => {
    switch (type) {
      case 'organization':
        return organizationSchema;

      case 'website':
        return websiteSchema;

      case 'localBusiness':
        return {
          '@context': 'https://schema.org',
          '@type': ['LocalBusiness', 'ProfessionalService'],
          '@id': `${COMPANY_INFO.url}/#organization`,
          name: COMPANY_INFO.name,
          alternateName: COMPANY_INFO.alternateName,
          image: COMPANY_INFO.image,
          logo: COMPANY_INFO.logo,
          url: COMPANY_INFO.url,
          telephone: COMPANY_INFO.telephone,
          email: COMPANY_INFO.email,
          priceRange: COMPANY_INFO.priceRange,
          currenciesAccepted: COMPANY_INFO.currenciesAccepted,
          paymentAccepted: COMPANY_INFO.paymentAccepted,
          address: COMPANY_INFO.address,
          geo: COMPANY_INFO.geo,
          founder: COMPANY_INFO.founder,
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '09:00',
              closes: '18:00'
            }
          ],
          sameAs: COMPANY_INFO.sameAs,
          areaServed: COMPANY_INFO.areaServed,
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '5',
            reviewCount: '12',
            bestRating: '5'
          },
          ...data
        };

      case 'professionalService':
        return {
          '@context': 'https://schema.org',
          '@type': 'ProfessionalService',
          '@id': `${COMPANY_INFO.url}/#professionalservice`,
          name: COMPANY_INFO.name,
          alternateName: COMPANY_INFO.alternateName,
          image: COMPANY_INFO.image,
          logo: COMPANY_INFO.logo,
          url: COMPANY_INFO.url,
          telephone: COMPANY_INFO.telephone,
          email: COMPANY_INFO.email,
          priceRange: COMPANY_INFO.priceRange,
          description: COMPANY_INFO.description,
          address: COMPANY_INFO.address,
          geo: COMPANY_INFO.geo,
          founder: COMPANY_INFO.founder,
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '09:00',
              closes: '18:00'
            }
          ],
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Services Web',
            itemListElement: [
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Développement Web',
                  description: 'Sites vitrines, applications web et landing pages performantes avec React, Next.js et les technologies modernes.'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Solutions E-Commerce',
                  description: 'Boutiques en ligne sur mesure avec WooCommerce, Stripe et solutions de paiement sécurisées.'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Design UI/UX',
                  description: 'Interfaces intuitives, maquettes Figma, prototypes interactifs et design systems.'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Solutions SaaS',
                  description: 'Plateformes SaaS multi-tenant, dashboards admin et outils métier sur mesure.'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Intelligence Artificielle',
                  description: "Chatbots IA, automatisation des processus et intégration d'API IA."
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Branding & SEO',
                  description: 'Identité visuelle et référencement naturel pour une visibilité maximale.'
                }
              }
            ]
          },
          sameAs: COMPANY_INFO.sameAs,
          areaServed: COMPANY_INFO.areaServed,
          knowsAbout: COMPANY_INFO.knowsAbout,
          ...data
        };

      case 'service':
        return {
          '@context': 'https://schema.org',
          '@type': 'Service',
          serviceType: data.serviceType || 'Développement web',
          provider: {
            '@id': `${COMPANY_INFO.url}/#organization`
          },
          areaServed: COMPANY_INFO.areaServed,
          description: data.description || COMPANY_INFO.description,
          ...data
        };

      case 'article':
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: data.title || '',
          description: data.description || '',
          image: data.image || COMPANY_INFO.logo,
          author: {
            '@type': 'Organization',
            '@id': `${COMPANY_INFO.url}/#organization`,
            name: COMPANY_INFO.name
          },
          publisher: {
            '@type': 'Organization',
            '@id': `${COMPANY_INFO.url}/#organization`,
            name: COMPANY_INFO.name,
            logo: {
              '@type': 'ImageObject',
              url: COMPANY_INFO.logo
            }
          },
          datePublished: data.datePublished || new Date().toISOString(),
          dateModified: data.dateModified || new Date().toISOString(),
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': data.url || COMPANY_INFO.url
          },
          ...data
        };

      case 'faq':
        if (data.questions) {
          return {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: (data.questions || []).map((q: { question: string; answer: string }) => ({
              '@type': 'Question',
              name: q.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: q.answer
              }
            }))
          };
        }
        return faqSchema;

      case 'breadcrumb':
        return {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: (data.items || []).map((item: { name: string; url: string }, index: number) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: item.url
          }))
        };

      default:
        return null;
    }
  };

  const structuredData = getStructuredData();

  if (!structuredData) return null;

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};
