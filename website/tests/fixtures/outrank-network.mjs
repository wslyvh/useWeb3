// Test-only preload. Keep production code pointed at the official Outrank API.
// Redirect its Fetch transport to the loopback fixture without a real key,
// DNS changes, certificates, or requests to Outrank's live publishing service.

const fixture = new URL(process.env.OUTRANK_FIXTURE_ORIGIN)
if (fixture.protocol !== 'http:' || fixture.hostname !== '127.0.0.1') throw new Error('Fixture must be loopback HTTP')

const original = globalThis.fetch
globalThis.fetch = function (input, options) {
  const request = new Request(input, options)
  const url = new URL(request.url)
  if (['outrank.so', 'www.outrank.so'].includes(url.hostname)) {
    return original(new Request(new URL(url.pathname + url.search, fixture), request))
  }
  return original(request)
}
