import type { Metadata } from 'next'
import { SITE_URL } from './directory'

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description, alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: { title: `${title} · useWeb3`, description, url: `${SITE_URL}${path}`, siteName: 'useWeb3', type: 'website', images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'useWeb3 — Explore. Learn. Build.' }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE_URL}/opengraph-image`] },
  }
}

export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function breadcrumbData(items: { name: string, path: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: `${SITE_URL}${item.path}` })) }
}
