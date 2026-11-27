import { notFound } from 'next/navigation'
import { blogPost } from '@/lib/blog'
import { localPosts } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'
import { PostView } from '@/components/post'

export const revalidate = 300
export const dynamicParams = true
export function generateStaticParams() { return localPosts('blog').map(post => ({ slug: post.slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const post = await blogPost((await params).slug)
  if (!post) return {}
  const metadata = pageMetadata(post.title, post.description, `/blog/${post.slug}`)
  return { ...metadata, openGraph: { ...metadata.openGraph, type: 'article', publishedTime: post.published, modifiedTime: post.updated } }
}
export default async function BlogArticle({ params }: { params: Promise<{ slug: string }> }) {
  const post = await blogPost((await params).slug)
  if (!post) notFound()
  return <PostView post={post} section="blog" />
}
