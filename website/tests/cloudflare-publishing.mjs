import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url)
const { Miniflare, Response, convertV4MiniflareOptions } = createRequire(require.resolve('wrangler/package.json'))('miniflare')
const root = fileURLToPath(new URL('../', import.meta.url))
import { writeFile } from 'node:fs/promises'
let state = 'published',
  reads = 0
const article = {
  id: 'workers-fixture',
  slug: 'workers-publishing-check',
  title: 'Workers publishing check',
  meta_description: 'A synthetic Workers publishing verification article.',
  html: '<h2>Workers fixture version one</h2><p>Test body.</p><script>fixtureUnsafeScript()</script><a href="https://example.test/partner">Partner</a>',
  content_markdown: '',
  image_url: '',
  tags: ['Development'],
  created_at: '2026-11-27T12:00:00Z',
  updated_at: '2026-11-27T12:00:00Z',
  reading_time_minutes: 1,
}
const config = convertV4MiniflareOptions({
  workers: [
    {
      name: 'useweb3-restored',
      modules: true,
      scriptPath: path.join(root, '.open-next/dry-run/worker.js'),
      compatibilityDate: '2026-11-27',
      compatibilityFlags: ['nodejs_compat', 'global_fetch_strictly_public'],
      bindings: { OUTRANK_BLOG_API_KEY: 'synthetic-workers-test-key', REVALIDATE_SECRET: 'synthetic-workers-refresh', NOINDEX: '0' },
      r2Buckets: { NEXT_INC_CACHE_R2_BUCKET: 'isolated-test-cache' },
      durableObjects: {
        NEXT_CACHE_DO_QUEUE: { className: 'DOQueueHandler', useSQLite: true },
        NEXT_TAG_CACHE_DO_SHARDED: { className: 'DOShardedTagCache', useSQLite: true },
      },
      serviceBindings: { WORKER_SELF_REFERENCE: 'useweb3-restored' },
      assets: { directory: path.join(root, '.open-next/assets'), binding: 'ASSETS', run_worker_first: true, routerConfig: { has_user_worker: true } },
      outboundService: async (request) => {
        const url = new URL(request.url)
        if (!['outrank.so', 'www.outrank.so'].includes(url.hostname)) throw new Error('Unexpected outbound request: ' + url.hostname)
        reads++
        assert.equal(request.headers.get('x-api-key'), 'synthetic-workers-test-key')
        if (state === 'outage') return Response.json({ error: 'Fixture outage' }, { status: 503 })
        const prefix = '/api/integrations/nextjs-blog/articles'
        if (url.pathname === prefix) return Response.json({ data: { articles: [article], total: 1, page: 1, limit: 50, total_pages: 1 } })
        if (url.pathname === `${prefix}/${article.slug}`) return Response.json({ data: { article } })
        return Response.json({ error: 'Not found' }, { status: 404 })
      },
    },
  ],
})
config.workers[0].config.exports.default = { type: 'worker' }
const mf = new Miniflare(config)
const checks = []
const request = (path, options = {}) => mf.dispatchFetch('https://www.useweb3.xyz' + path, { headers: { 'User-Agent': 'Twitterbot' }, ...options })
async function read(path) {
  const response = await request(path)
  return { status: response.status, body: await response.text() }
}
async function refresh() {
  const response = await request('/api/revalidate', { method: 'POST', headers: { authorization: 'Bearer synthetic-workers-refresh' } })
  assert.equal(response.status, 200, (await response.text()).slice(0, 3000))
}
try {
  await mf.ready
  await refresh()
  const first = await read('/blog/' + article.slug)
  assert.equal(first.status, 200)
  assert.match(first.body, /Workers fixture version one/)
  assert.match(first.body, /rel="sponsored noopener noreferrer"/)
  assert.doesNotMatch(first.body, /fixtureUnsafeScript/)
  checks.push('New Outrank slug renders through the official SDK in the Workers runtime with sanitized sponsored links')
  const list = await read('/blog')
  assert.equal(list.status, 200)
  assert.match(list.body, /workers-publishing-check/)
  assert.match(list.body, /How to choose a Web3 course/)
  checks.push('Runtime blog includes remote posts and the bundled local articles without filesystem access')
  const sitemap = await read('/sitemap.xml')
  assert.equal(sitemap.status, 200)
  assert.match(sitemap.body, /workers-publishing-check/)
  checks.push('Remote article appears in the runtime sitemap')
  article.html = '<h2>Workers fixture version two</h2><p>Updated.</p>'
  article.updated_at = '2026-11-27T13:00:00Z'
  await refresh()
  const update = await read('/blog/' + article.slug)
  assert.equal(update.status, 200)
  assert.match(update.body, /Workers fixture version two/)
  checks.push('Authenticated tag invalidation updates the article through R2 and Durable Objects')
  assert.equal((await read('/blog/workers-fixture-missing')).status, 404)
  checks.push('An upstream missing article returns a real 404')
  state = 'outage'
  await refresh()
  assert.ok((await read('/blog/workers-new-during-outage')).status >= 500)
  const during = await read('/sitemap.xml')
  assert.ok(during.status >= 500 || during.body.includes(article.slug))
  assert.equal((await read('/guides/beginners-guide-to-web3')).status, 200)
  checks.push('An upstream outage preserves local guides and does not publish a reduced sitemap or false article 404')
  assert.ok(reads >= 4)
  await writeFile(
    path.join(root, 'workers-publishing-verification.json'),
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        mode: 'Isolated Miniflare Workers runtime with synthetic Outrank responses; no production cache or external API requests',
        liveOutrankVerified: false,
        checks,
        upstreamRequests: reads,
      },
      null,
      2
    ) + '\n'
  )
  console.log(JSON.stringify({ ok: true, checks: checks.length, upstreamRequests: reads }))
} finally {
  await mf.dispose()
}
