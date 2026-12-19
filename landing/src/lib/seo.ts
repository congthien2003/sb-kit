import { projectLinks } from '@/config/project-links';
import type { Locale } from '@/config/site';
import { siteConfig } from '@/config/site';

export function buildSoftwareApplicationJsonLd(
  locale: Locale,
  description: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: siteConfig.name,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Cross-platform',
    url: new URL(`/${locale}`, siteConfig.url).toString(),
    inLanguage: locale,
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    sameAs: [projectLinks.source, projectLinks.npm],
  };
}
