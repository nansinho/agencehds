import { Helmet } from 'react-helmet-async';

interface StructuredDataProps {
  type?: 'organization' | 'website' | 'localBusiness' | 'article' | 'breadcrumb' | 'service' | 'faq' | 'professionalService';
  data?: Record<string, any>;
}

// Informations centralisées de l'entreprise
const COMPANY_INFO = {
  name: 'Agence HDS',
  legalName: 'NANS HARUA',
  url: 'https://agencehds.fr',
  logo: 'https://agencehds.fr/favicon.svg',
  description: 'Agence de développement web experte en création de sites internet, applications web et solutions digitales sur mesure avec intelligence artificielle',
  email: 'contact@agencehds.fr',
  telephone: '+33-6-XX-XX-XX-XX',
  foundingDate: '2014',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'France',
    addressCountry: 'FR'
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: '48.8566',
    longitude: '2.3522'
  },
  sameAs: [
    'https://www.linkedin.com/company/agencehds',
    'https://twitter.com/agencehds',
    'https://www.facebook.com/agencehds'
  ],
  priceRange: '€€-€€€',
  openingHours: 'Mo-Fr 09:00-18:00',
  areaServed: {
    '@type': 'Country',
    name: 'France'
  },
  knowsAbout: [
    'Développement web',
    'WordPress',
    'React',
    'E-commerce',
    'Intelligence artificielle',
    'SEO',
    'Applications web',
    'Sites internet'
  ]
};

export const StructuredData = ({ type = 'organization', data = {} }: StructuredDataProps) => {
  const getStructuredData = () => {
    switch (type) {
      case 'organization':
        return {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          '@id': `${COMPANY_INFO.url}/#organization`,
          name: COMPANY_INFO.name,
          legalName: COMPANY_INFO.legalName,
          url: COMPANY_INFO.url,
          logo: {
            '@type': 'ImageObject',
            '@id': `${COMPANY_INFO.url}/#logo`,
            url: COMPANY_INFO.logo,
            contentUrl: COMPANY_INFO.logo,
            caption: COMPANY_INFO.name
          },
          image: COMPANY_INFO.logo,
          description: COMPANY_INFO.description,
          foundingDate: COMPANY_INFO.foundingDate,
          address: COMPANY_INFO.address,
          contactPoint: [
            {
              '@type': 'ContactPoint',
              contactType: 'customer service',
              email: COMPANY_INFO.email,
              availableLanguage: ['French', 'English']
            },
            {
              '@type': 'ContactPoint',
              contactType: 'sales',
              email: COMPANY_INFO.email,
              availableLanguage: ['French', 'English']
            }
          ],
          sameAs: COMPANY_INFO.sameAs,
          areaServed: COMPANY_INFO.areaServed,
          knowsAbout: COMPANY_INFO.knowsAbout,
          ...data
        };

      case 'website':
        return {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': `${COMPANY_INFO.url}/#website`,
          name: COMPANY_INFO.name,
          url: COMPANY_INFO.url,
          description: COMPANY_INFO.description,
          publisher: {
            '@id': `${COMPANY_INFO.url}/#organization`
          },
          inLanguage: 'fr-FR',
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${COMPANY_INFO.url}/recherche?q={search_term_string}`
            },
            'query-input': 'required name=search_term_string'
          },
          ...data
        };

      case 'localBusiness':
        return {
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          '@id': `${COMPANY_INFO.url}/#localbusiness`,
          name: COMPANY_INFO.name,
          image: COMPANY_INFO.logo,
          url: COMPANY_INFO.url,
          telephone: COMPANY_INFO.telephone,
          email: COMPANY_INFO.email,
          priceRange: COMPANY_INFO.priceRange,
          address: COMPANY_INFO.address,
          geo: COMPANY_INFO.geo,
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
          ...data
        };

      case 'professionalService':
        return {
          '@context': 'https://schema.org',
          '@type': 'ProfessionalService',
          '@id': `${COMPANY_INFO.url}/#professionalservice`,
          name: COMPANY_INFO.name,
          image: COMPANY_INFO.logo,
          url: COMPANY_INFO.url,
          telephone: COMPANY_INFO.telephone,
          email: COMPANY_INFO.email,
          priceRange: COMPANY_INFO.priceRange,
          description: COMPANY_INFO.description,
          address: COMPANY_INFO.address,
          geo: COMPANY_INFO.geo,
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
            name: 'Services de développement web',
            itemListElement: [
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Création de site vitrine',
                  description: 'Sites web professionnels pour présenter votre activité'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Création de site e-commerce',
                  description: 'Boutiques en ligne avec WooCommerce'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Application web sur mesure',
                  description: 'Applications web personnalisées avec React et technologies modernes'
                }
              },
              {
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: 'Maintenance et support',
                  description: 'Services de maintenance et support technique continu'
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
          })),
          ...data
        };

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
