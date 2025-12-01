import { Helmet } from 'react-helmet-async';

interface StructuredDataProps {
  type?: 'organization' | 'website' | 'localBusiness' | 'article' | 'breadcrumb';
  data?: Record<string, any>;
}

export const StructuredData = ({ type = 'organization', data = {} }: StructuredDataProps) => {
  const getStructuredData = () => {
    switch (type) {
      case 'organization':
        return {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Agence HDS',
          url: 'https://agencehds.fr',
          logo: 'https://agencehds.fr/logo.png',
          description: 'Agence de développement web experte en création de sites internet et applications web sur mesure',
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'FR'
          },
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'Customer Service',
            email: 'contact@agencehds.fr'
          },
          sameAs: [
            'https://www.linkedin.com/company/agencehds',
            'https://twitter.com/agencehds'
          ],
          ...data
        };

      case 'website':
        return {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Agence HDS',
          url: 'https://agencehds.fr',
          description: 'Agence de développement web spécialisée en solutions digitales sur mesure',
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: 'https://agencehds.fr/search?q={search_term_string}'
            },
            'query-input': 'required name=search_term_string'
          },
          ...data
        };

      case 'localBusiness':
        return {
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          '@id': 'https://agencehds.fr',
          name: 'Agence HDS',
          image: 'https://agencehds.fr/logo.png',
          url: 'https://agencehds.fr',
          telephone: '+33-XXX-XXX-XXX',
          priceRange: '€€',
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'FR'
          },
          geo: {
            '@type': 'GeoCoordinates'
          },
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday'
            ],
            opens: '09:00',
            closes: '18:00'
          },
          ...data
        };

      case 'article':
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: data.title || '',
          description: data.description || '',
          image: data.image || '',
          author: {
            '@type': 'Organization',
            name: 'Agence HDS'
          },
          publisher: {
            '@type': 'Organization',
            name: 'Agence HDS',
            logo: {
              '@type': 'ImageObject',
              url: 'https://agencehds.fr/logo.png'
            }
          },
          datePublished: data.datePublished || new Date().toISOString(),
          dateModified: data.dateModified || new Date().toISOString(),
          ...data
        };

      case 'breadcrumb':
        return {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: data.items || []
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
