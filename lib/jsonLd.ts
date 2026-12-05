import { defaultOgImage, siteAuthors, siteDescription, siteName, siteUrl } from '@/lib/seo'

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function buildHomeJsonLd() {
  const organizationId = `${siteUrl}/#organization`
  const websiteId = `${siteUrl}/#website`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: siteName,
        url: siteUrl,
        logo: `${siteUrl}/marca/logo-riegos-dev-ponto.svg`,
        image: defaultOgImage.url,
        description: siteDescription,
        email: 'contato@riegosdev.cloud',
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: 'contato@riegosdev.cloud',
            availableLanguage: ['pt-BR'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: siteName,
        url: siteUrl,
        publisher: { '@id': organizationId },
        inLanguage: 'pt-BR',
      },
      {
        '@type': 'WebPage',
        '@id': `${siteUrl}/#webpage`,
        author: siteAuthors.map(author => ({ '@type': 'Person', name: author.name })),
        url: siteUrl,
        name: siteName,
        description: siteDescription,
        isPartOf: { '@id': websiteId },
        about: { '@id': organizationId },
        inLanguage: 'pt-BR',
      },
      {
        '@type': 'Service',
        '@id': `${siteUrl}/#service-ai-automation`,
        name: 'Sites, automações e sistemas sob medida',
        serviceType: 'Desenvolvimento de sites, automação de processos e sistemas sob medida',
        provider: { '@id': organizationId },
        areaServed: 'BR',
        url: siteUrl,
        description: siteDescription,
      },
    ],
  }
}
