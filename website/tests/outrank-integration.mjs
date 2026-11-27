import assert from 'node:assert/strict'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'

const root = fileURLToPath(new URL('../', import.meta.url))
const workspace = await mkdtemp(path.join(os.tmpdir(), 'useweb3-outrank-'))
const checks = []
let application
let logs = ''
let state = 'published'
let reads = 0
const article = {
  id: 'fixture-article', slug: 'fixture-publishing-check', title: 'Fixture publishing check',
  meta_description: 'A synthetic article used only by the local integration verifier.',
  html: '<h2>Fixture body version one</h2><p>Useful test content.</p><a href="https://example.test/partner">Partner</a><script>fixtureUnsafeScript()</script>',
  content_markdown: '', image_url: '', tags: ['Development'],
  created_at: '2026-11-27T12:00:00Z', updated_at: '2026-11-27T12:00:00Z', reading_time_minutes: 1,
}
const fixture = http.createServer((request, response) => {
  reads++
  if (request.headers['x-api-key'] !== 'synthetic-useweb3-test-key') {
    response.writeHead(401).end(JSON.stringify({ error: 'Invalid fixture key' }))
    return
  }
  if (state === 'outage') {
    response.writeHead(503, { 'content-type': 'application/json' }).end(JSON.stringify({ error: 'Fixture temporarily unavailable' }))
    return
  }
  const url = new URL(request.url, 'http://fixture.test')
  const prefix = '/api/integrations/nextjs-blog/articles'
  response.setHeader('content-type', 'application/json')
  if (url.pathname === prefix) {
    // Include a collision with a local post to verify the local article wins.
    const articles = [article, { ...article, id: 'fixture-collision', slug: 'choose-a-web3-course', title: 'Fixture must not overwrite local editorial' }]
    response.end(JSON.stringify({ data: { articles, total: articles.length, page: 1, limit: 50, total_pages: 1 } }))
  } else if (url.pathname === `${prefix}/${article.slug}`) {
    response.end(JSON.stringify({ data: { article } }))
  } else {
    response.writeHead(404).end(JSON.stringify({ error: 'Article not found' }))
  }
})

async function request(pathname, options = {}) {
  return fetch(application.origin + pathname, { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'Twitterbot' }, ...options })
}
async function refresh() {
  const result = await request('/api/revalidate', { method: 'POST', headers: { authorization: 'Bearer synthetic-refresh-test-key' } })
  assert.equal(result.status, 200)
}
async function eventually(pathname, predicate) {
  let last
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await request(pathname)
    last = { status: response.status, body: await response.text() }
    if (predicate(last)) return last
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error(`Condition did not become true for ${pathname}: status ${last?.status}`)
}

try {
  await new Promise(resolve => fixture.listen(0, '127.0.0.1', resolve))
  const fixtureOrigin = `http://127.0.0.1:${fixture.address().port}`
  // Work on an isolated artifact, so synthetic articles never enter a deployable cache.
  await cp(path.join(root, '.next/standalone'), workspace, { recursive: true })
  const probe = http.createServer()
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve))
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  const child = spawn(process.execPath, ['--import', path.join(root, 'tests/fixtures/outrank-network.mjs'), path.join(workspace, 'server.js')], {
    cwd: workspace, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, HOSTNAME: '127.0.0.1', PORT: String(port), OUTRANK_FIXTURE_ORIGIN: fixtureOrigin, OUTRANK_BLOG_API_KEY: 'synthetic-useweb3-test-key', REVALIDATE_SECRET: 'synthetic-refresh-test-key', NEXT_TELEMETRY_DISABLED: '1' },
  })
  application = { child, origin: `http://127.0.0.1:${port}` }
  child.stdout.on('data', chunk => { logs += chunk })
  child.stderr.on('data', chunk => { logs += chunk })
  child.on('error', error => { logs += error.message })
  await eventually('/about', result => result.status === 200).catch(async error => {
    // Startup may precede the first successful connection.
    if (error.cause?.code !== 'ECONNREFUSED') throw error
    await new Promise(resolve => setTimeout(resolve, 500))
    await eventually('/about', result => result.status === 200)
  })
  await refresh()

  const first = await eventually(`/blog/${article.slug}`, r => r.status === 200 && r.body.includes('Fixture body version one'))
  assert.ok(first.body.includes(`rel="canonical" href="https://www.useweb3.xyz/blog/${article.slug}"`))
  assert.match(first.body, /Sponsored article/)
  assert.match(first.body, /rel="sponsored noopener noreferrer"/)
  assert.doesNotMatch(first.body, /fixtureUnsafeScript/)
  checks.push('New remote slug renders full sanitized content, canonical, disclosure, and qualified link without a rebuild')

  await eventually('/blog', r => r.status === 200 && r.body.includes(article.slug))
  const local = await request('/blog/choose-a-web3-course')
  const localBody = await local.text()
  assert.equal(local.status, 200)
  assert.match(localBody, /How to choose a Web3 course you will actually finish/)
  assert.doesNotMatch(localBody, /Fixture must not overwrite/)
  checks.push('Remote posts join the blog list while local editorial wins slug collisions')

  await eventually('/sitemap.xml', r => r.status === 200 && r.body.includes(`/blog/${article.slug}</loc>`))
  checks.push('New remote URL is included in the sitemap')

  article.html = '<h2>Fixture body version two</h2><p>Updated test content.</p>'
  article.updated_at = '2026-11-27T13:00:00Z'
  await refresh()
  await eventually(`/blog/${article.slug}`, r => r.status === 200 && r.body.includes('Fixture body version two'))
  checks.push('Authenticated refresh makes an updated article visible without a rebuild')

  const missing = await request('/blog/fixture-does-not-exist')
  assert.equal(missing.status, 404)
  checks.push('A confirmed upstream missing article returns 404')

  state = 'outage'
  await refresh()
  const unavailable = await request('/blog/fixture-new-during-outage')
  assert.ok(unavailable.status >= 500, `Upstream outage returned ${unavailable.status}`)
  const sitemap = await request('/sitemap.xml')
  const sitemapBody = await sitemap.text()
  assert.ok(sitemap.status >= 500 || sitemapBody.includes(`/blog/${article.slug}</loc>`), 'An outage dropped the remote article from a successful sitemap')
  const guide = await request('/guides/beginners-guide-to-web3')
  assert.equal(guide.status, 200)
  checks.push('Outage does not fabricate a 404 or a reduced successful sitemap; local guides remain readable')
  assert.ok(reads >= 4, 'Fixture was not exercised')
  const result = { checkedAt: new Date().toISOString(), mode: 'Isolated standalone production artifact with synthetic Outrank HTTP responses', liveOutrankVerified: false, checks, upstreamRequests: reads }
  await writeFile(path.join(root, 'publishing-verification.json'), JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify({ ok: true, checks: checks.length, liveOutrankVerified: false }))
} catch (error) {
  console.error(error)
  console.error(logs.slice(-5000))
  process.exitCode = 1
} finally {
  if (application?.child.exitCode === null) {
    application.child.kill('SIGTERM')
    await Promise.race([once(application.child, 'exit'), new Promise(resolve => setTimeout(resolve, 3000))])
    if (application.child.exitCode === null) application.child.kill('SIGKILL')
  }
  fixture.closeAllConnections()
  await new Promise(resolve => fixture.close(resolve))
  await rm(workspace, { recursive: true, force: true })
}
