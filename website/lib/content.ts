import 'server-only'
import documents from '../content/documents.json' with { type: 'json' }
import matter from 'gray-matter'
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'

export interface Post {
  slug: string
  title: string
  description: string
  published: string
  updated: string
  author: string
  tags: string[]
  content: string
  image?: string
  sponsored?: boolean
}

export function cleanHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: { a: ['href', 'title', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'], code: ['class'], th: ['scope'], td: ['colspan', 'rowspan'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['https'] },
    allowProtocolRelative: false,
    transformTags: { img: sanitizeHtml.simpleTransform('img', { loading: 'lazy' }) },
  })
}

export function localPosts(section: 'guides' | 'blog'): Post[] {
  return documents[section].map(document => {
    const { data, content } = matter(document.markdown)
    return {
      slug: document.slug, title: data.title, description: data.description,
      published: String(data.published), updated: String(data.updated), author: data.author || 'useWeb3',
      tags: data.tags || [], content: cleanHtml(marked.parse(content, { async: false })),
    }
  }).sort((a, b) => b.published.localeCompare(a.published))
}

export const localPost = (section: 'guides' | 'blog', slug: string) => localPosts(section).find(post => post.slug === slug)
export const displayDate = (date: string) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
