export default function StructuredData() {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Moritz Lembert',
    jobTitle: 'Advisor & Executive Coach to Founders & CEOs',
    url: 'https://www.lembertstudio.com',
    sameAs: [
      'https://www.linkedin.com/in/moritzlembert/',
      'https://www.lembertstudio.com',
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Widnau',
      addressRegion: 'St. Gallen',
      addressCountry: 'CH',
    },
    areaServed: ['Switzerland', 'Liechtenstein', 'Austria', 'Germany'],
    knowsAbout: [
      'Executive Coaching',
      'Business Coaching for Entrepreneurs',
      'Founder Coaching',
      'Leadership Development',
      'Organizational Development',
      'Team Development',
      'Business Coaching for Coaches and Practitioners',
      'Client Acquisition for Coaches',
      'Ontological Coaching',
      'Unternehmercoaching',
      'Führungskräfteentwicklung',
    ],
    knowsLanguage: ['de', 'en'],
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'Professional Certification',
      name: 'ICF Professional Certified Coach (PCC)',
      recognizedBy: {
        '@type': 'Organization',
        name: 'International Coaching Federation',
      },
    },
    worksFor: { '@type': 'Organization', name: 'Lembert Studio GmbH' },
    description:
      'Moritz Lembert works with established business owners and their teams on leadership, strategy and organisational development, and with coaches, consultants and other practitioners on building a thriving practice.',
    image: 'https://www.lembertstudio.com/images/portrait.jpeg',
    email: 'moritz@lembertstudio.com',
  }

  const professionalService = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Lembert Studio GmbH',
    alternateName: 'Lembert Studio',
    url: 'https://www.lembertstudio.com',
    logo: 'https://www.lembertstudio.com/images/portrait.jpeg',
    description:
      'Games Worth Playing. Business coaching, leadership and organisational development for established service business owners and their teams, and business coaching for independent practitioners.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Widnau',
      addressRegion: 'St. Gallen',
      streetAddress: 'Augiessenstrasse 22',
      postalCode: '9443',
      addressCountry: 'CH',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '47.4047',
      longitude: '9.6370',
    },
    areaServed: [
      { '@type': 'Country', name: 'Switzerland' },
      { '@type': 'Country', name: 'Liechtenstein' },
      { '@type': 'Country', name: 'Austria' },
      { '@type': 'Country', name: 'Germany' },
    ],
    serviceType: [
      'Business Coaching for Entrepreneurs',
      'Executive Coaching',
      'Leadership Development',
      'Organizational Development',
      'Team Coaching and Workshops',
      'Business Coaching for Coaches and Practitioners',
      'Business Retreats',
    ],
    knowsLanguage: ['de', 'en'],
    founder: { '@type': 'Person', name: 'Moritz Lembert' },
    sameAs: ['https://www.linkedin.com/in/moritzlembert/'],
    // No telephone key at all. It used to be `telephone: null`, which
    // serialises into the JSON-LD as a null value rather than being absent.
    email: 'moritz@lembertstudio.com',
  }

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Lembert Studio',
    url: 'https://www.lembertstudio.com',
    description:
      'Business coaching, leadership and organisational development for established business owners, their teams and independent practitioners. St. Gallen region, Switzerland.',
    inLanguage: ['de-CH', 'en-GB'],
    author: { '@type': 'Person', name: 'Moritz Lembert' },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(professionalService) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  )
}
