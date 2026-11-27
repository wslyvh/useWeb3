import Link from 'next/link'
import type { Resource } from '@/lib/directory'

export function ResourceCard({ resource }: { resource: Resource }) {
  return <article className="resource-card">
    <div className="card-top"><span className="resource-domain">{new URL(resource.url).hostname.replace(/^www\./, '')}</span><span className="level">{resource.level}</span></div>
    <h3><Link href={`/${resource.category}/${resource.slug}`}>{resource.title}</Link></h3>
    <p>{resource.description}</p>
    <a className="text-link" href={resource.url} rel="noopener noreferrer">Visit resource<span className="sr-only">: {resource.title}</span></a>
  </article>
}
