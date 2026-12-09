import resources from '@/content/resources.json'
import popularity from '@/content/popularity.json'

export const categories = [
  { id: 'courses', title: 'Courses', icon: '⌘', description: 'Learn Ethereum, Solidity, and cryptography through structured courses.' },
  { id: 'code-challenges', title: 'Code challenges', icon: '{ }', description: 'Build dapps, solve contract puzzles, and practice security skills.' },
  { id: 'starter-kits', title: 'Starter kits', icon: '▧', description: 'Start an Ethereum project with a working development stack.' },
  { id: 'websites', title: 'Developer resources', icon: '◎', description: 'APIs, backends, hosting, monitoring, and references for web and Web3 applications.' },
  { id: 'books', title: 'Books & documentaries', icon: '▤', description: 'Explore Ethereum’s technology, people, and history through books and films.' },
  { id: 'podcasts', title: 'Podcasts', icon: '◉', description: 'Conversations with Web3 builders and researchers.' },
  { id: 'earn', title: 'Earn', icon: '↗', description: 'Jobs, hackathons, security bounties, and funding for Web3 builders.' },
  { id: 'guides', title: 'Guides', icon: '≡', description: 'Learn Web3 fundamentals and smart contract engineering.' },
] as const

export type Resource = typeof resources[number]
export const allResources: Resource[] = resources
export const directoryResources = allResources
const popularityByPath = popularity.resources as Record<string, { last365: { outboundClicks: number, pageviews: number } }>
function comparePopularity(a: Resource, b: Resource) {
  const first = popularityByPath[`/${a.category}/${a.slug}`]?.last365
  const second = popularityByPath[`/${b.category}/${b.slug}`]?.last365
  return (second?.outboundClicks || 0) - (first?.outboundClicks || 0) || (second?.pageviews || 0) - (first?.pageviews || 0)
}
export const getCategory = (id: string) => categories.find(category => category.id === id)
export const getResources = (id: string) => directoryResources.filter(resource => resource.category === id).sort(comparePopularity)
export const readerFavorites = () => directoryResources.filter(resource => resource.reviewLabel !== 'Historical').sort(comparePopularity).slice(0, 6)
export function guidePopularity(slug: string) {
  const guides = popularity.guides as Record<string, { last365: { pageviews: number } }>
  return guides[`/guides/${slug}`]?.last365.pageviews || 0
}
export const getResource = (category: string, slug: string) => allResources.find(resource => resource.category === category && resource.slug === slug)
export const REVIEWED_DATE = '2026-12-09'
export const SITE_URL = 'https://www.useweb3.xyz'
