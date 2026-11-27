import { timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'

export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET
  const received = request.headers.get('authorization')?.replace(/^Bearer /, '')
  if (!expected || !received || Buffer.byteLength(expected) !== Buffer.byteLength(received) || !timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // A cache refresh only. Articles are read from the official Outrank Blog API;
  // this endpoint is not a publish_articles storage webhook.
  revalidateTag('blog', { expire: 0 })
  return Response.json({ revalidated: true })
}
