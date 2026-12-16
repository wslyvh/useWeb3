# useWeb3 restoration

This is the deployment root for the active website. The original application is preserved in [`../archive/legacy-site/`](../archive/legacy-site/ARCHIVE.md). Its workflows are renamed `.disabled` and kept outside the active GitHub Actions directory. The legacy Vercel cron configuration is archived too; no repository jobs run.

The restored site uses Next.js App Router and the official `outrank-next-js-blog` client. It includes 37 curated directory resources, three community links, eight category pages, six guides, seven original blog posts, and a static `/contribute` page. Five historical guide URLs are preserved. It needs no wallet connection, database, or GitHub API token.

## Run and verify

Use Node.js 24 LTS and npm in this directory:

```sh
npm ci
npm test
npm run check
npm run build
npm run start
```

After building, `npm run test:publishing` verifies new and updated article publication against a local synthetic Outrank API using an isolated copy of the standalone artifact. It tests real application rendering and the official SDK without a real API key or outbound requests to Outrank. The temporary server and copied artifact are removed after the check; test content never enters the deployable cache. This is integration-contract verification, not proof of a connected Outrank account.

For development, use `npm run dev`. No environment variables are needed to browse the directory, guides, or the initial blog.

The build must run with normal permission to spawn TypeScript child processes. The restricted agent process sandbox on this machine returned empty output from those children; the production build passed outside that sandbox. Type checking is also available independently with `npm run check`.

The original application's pre-existing local edits were preserved under `archive/legacy-site/`; they were not incorporated into this app.

## Live Cloudflare deployment

The restored site is live at **https://www.useweb3.xyz**. Both the apex and `www` are custom domains on the **`useweb3-restored`** Worker. The apex permanently redirects to `www`, preserving the path and query. The separate **`useweb3-static`** retirement Worker remains available for rollback. See `deployment.json` for the deployed version, domain bindings, and rollback identifiers.

This app uses the OpenNext Cloudflare adapter with an R2 incremental cache and SQLite Durable Objects for regeneration and tag invalidation. The R2 account was already enabled; no subscription was activated or upgraded. Only the site's dedicated `useweb3-next-cache` bucket was created. Existing unrelated buckets were not used.

From `website/`, deploy an updated build with:

```sh
npm ci
npm test
npm run check
npm run build:cloudflare
npm run test:publishing:cloudflare
npm run deploy:cloudflare
```

`build:cloudflare` runs the regular Next.js build and generates `.open-next/`. `deploy:cloudflare` uploads the **already built** artifact and initializes its remote cache. Always build after changing application code or build-time configuration. Wrangler manages the two custom domains declared in `wrangler.jsonc`.

For local Workers verification after building, run `npm run preview:cloudflare -- --port 8787 --ip 127.0.0.1 --infer-origin-from-routes false`, then `SMOKE_URL=http://127.0.0.1:8787 node scripts/smoke.mjs`. Preserving the local origin prevents the apex-domain redirect from sending preview checks to production. `test:publishing:cloudflare` verifies the actual bundled Worker, official Outrank SDK, bundled local content, R2 cache, and Durable Object invalidation in isolated Miniflare storage with synthetic responses. It never uses real Outrank credentials or production cache contents. Expected fixture outage errors appear during its outage checks.

The `*.workers.dev` hostname receives `X-Robots-Tag: noindex`; the production domains do not. Full public HTTP checks passed and are saved in `production-verification.json`:

```sh
SMOKE_URL=https://www.useweb3.xyz SMOKE_REPORT=production-verification.json node scripts/smoke.mjs
```

Production secrets `OUTRANK_BLOG_API_KEY` and `REVALIDATE_SECRET` are installed in Cloudflare and are not committed files. The publishing key belongs to the dedicated marketplace integration listed below. Changes to a runtime secret take effect without rebuilding; allow up to five minutes for cached blog data to expire, or perform an authenticated refresh. Build-time verification settings still require a new build and deployment.

Rollback: point the two custom domains back to Worker `useweb3-static`; its original version is `7b6619ec-9f40-421b-a78c-cfc717ae79d6`. A local snapshot of the original bindings, settings, version history, and public HTML is retained at `/tmp/useweb3-deployment-backup/`. This is a temporary local path, so copy it to durable storage if retaining it beyond this session is necessary. No source or deployment on the retirement Worker was replaced. For a later code-only rollback on the new Worker, use Wrangler's deployment/version commands with the known good version in `deployment.json`.

## Alternative Node/Docker deployment

Use the existing hosting arrangement or a standard Node host. For Vercel, select **Root Directory: `website`**, use the Next.js preset, and keep this directory's lockfile. No new paid subscription is required by the app.

For a container host such as Coolify, set the build context/base directory to `website` and use its Dockerfile. The app listens on port 3000 and runs as an unprivileged user. Build from this directory with:

```sh
docker build -t useweb3-restored .
docker run --rm -p 3000:3000 --env-file .env.local useweb3-restored
```

Copy `.env.example` to `.env.local` only if you need configuration. Keep secrets out of Git. Public metadata settings and analytics script configuration should be set before the production build; redeploy after changing them.

The canonical origin is **https://www.useweb3.xyz**. Configure both the apex and `www` on the selected host, using the DNS values it actually supplies. The app permanently redirects the apex to `www`, preserving paths and query strings. Do not redirect old page paths to the homepage. Keep email records and Google's verification TXT record intact.

Use `NOINDEX=1` for a temporary preview and rebuild with `NOINDEX=0` for the public domain. An unlisted preview URL is not a substitute for noindex.

Before changing hosts again, save the current Cloudflare deployment and domain bindings for rollback.

## Outrank seller setup

Seller onboarding is complete and **all six eligibility checks pass**. The seller is active with automatic approval, at most **one article on Monday, Wednesday, and Friday**. Payout details were explicitly deferred by the owner; Outrank allows enrollment and eligibility before those details are entered. The owner will add their registered business and PayPal details on the Outrank Payouts page later.

- Product: **`eb5edb7d-21b2-4646-8455-6e74d2e9075f`**, UseWeb3. The unrelated Show Up product was never used.
- GSC: verified existing **`sc-domain:useweb3.xyz`** property, connected and readable. The temporary verification gap did not remove the history used by Outrank.
- Marketplace publishing: **`abc1465d-91da-4587-919c-c19f4dd35cd4`**, Next.js Blog, active and claimed for marketplace placements.
- Eligibility: **DR 38 / 30 required**, **100 average organic clicks per month / 50 required** (300 clicks in the last 90 days), **16 months of history / 3 required**, GSC connected, publishing connected, content policy passed.
- Credentials: browser OAuth for CLI management; publishing and refresh credentials stored privately in Cloudflare. No credential was requested from or printed to the user.

See `outrank-onboarding.json` for the confirmed enrollment, settings, and exact check results. `outrank-live-integration.json` records the real credential/API verification and live Worker reads. No placement or earnings have occurred yet; a first real placement will verify the complete paid-publication cycle.

Outrank requires a marketplace connection separate from the ordinary article-publishing default. The dedicated marketplace connection is the one used by the site. The temporary unused regular connection created during setup was removed; there is no regular article subscription or automatic keyword-generation service configured for this experiment. Do not replace the marketplace connection with a regular article integration.

The official Outrank SDK fetches article content server-side. **No publish webhook or writable filesystem is needed.** Its Axios transport is explicitly configured to use **Fetch**, with the canonical `https://www.outrank.so` API origin. The Node HTTP transport failed on the real Cloudflare runtime despite passing isolated tests; the Fetch transport was verified against the live API from the deployed Worker. Synthetic publishing tests continue to run against isolated fixtures.

New article slugs work at runtime. The list, articles, and sitemap revalidate every five minutes. The authenticated POST `/api/revalidate` invalidates blog tags; it is not a publishing webhook. When Outrank is unavailable, local posts remain readable, upstream failures are not disguised as article 404s, and the sitemap fails instead of dropping previously published remote URLs.

Marketplace posts carry a sponsorship disclosure and qualified external links. Directory listings remain independently curated. If the app later fetches unpaid editorial posts too, add a verified per-article sponsorship distinction first.

### Product brief

> UseWeb3 is an English-language learning resource for developers exploring Ethereum and Web3. It provides a short curated directory of courses, coding challenges, starter kits, developer resources, books, documentaries, and podcasts, together with practical guides and a developer blog. Readers are beginning and intermediate software developers learning smart contracts, testing, wallet integration, and blockchain infrastructure. Relevant partners include developer tooling, security, infrastructure, educational platforms, and software services that genuinely fit that audience. Avoid unrelated consumer products, token speculation, trading signals, guaranteed earnings, and airdrop promotions. Write in clear, practical language; cite primary documentation and never invent hands-on experience.

### Measurement

Eligibility began November 27, 2026. Record accepted/published placements, pending and cleared earnings, actual hosting costs, and GSC clicks. Review the experiment after 30 days of eligibility. A first successful placement and eventual payout will establish whether the domain generates revenue. No content subscription or backlink purchase was made for this setup.

## Content maintenance

Outreach is out of scope for this experiment. Keep growth work on UseWeb3 content, tools, and technical SEO; do not contact organizations or personal contacts on its behalf.

December 16 growth iteration: `/guides/web3-app-launch-checklist` provides a 20-item interactive review with browser-local progress, reset, and Markdown export. Its explanatory guide and `/blog/rpc-vs-api-blockchain-data` link to primary documentation and the existing infrastructure articles. The homepage features the checklist. The historical `/jobs` and `/tutorials` category URLs permanently redirect to `/earn` and `/guides`; individual retired listings still return 404. The redirects address relevant old inbound links without restoring stale tutorials or changing the canonical sitemap URLs. Privacy copy documents checklist storage. No recurring publishing service or paid backlink plan was activated.

On December 9, the owner approved broadening UseWeb3 toward developer tools and application infrastructure while retaining its Web3 focus. The homepage, About page, blog introduction, metadata, and developer-resources category cover APIs, backends, databases, authentication, deployment, monitoring, testing, and security. Three original decision guides cover database architecture, wallet login and user accounts, and frontend deployment/monitoring. All three use their actual December 9 publication date and link to current primary documentation. Supabase, Cloudflare Workers, and Sentry were added to the existing developer-resources category. The homepage shows the three newest local posts; the blog retains all articles. No legacy tutorials or removed categories were reintroduced. `content/infrastructure-review.json` records the source checks. Outrank's product name, description, three target audiences, and article/keyword instructions were aligned with this published coverage; `outrank-positioning.json` records verified saved values. The one-per-weekday seller limit and automatic approval settings remain intact. No support outreach, additional site enrollment, subscription, or recurring publishing job was started.

`content/resources.json` is the directory allowlist. Removing an entry also removes its directory detail page and sitemap entry; missing pages return a real 404. Retained resources keep their original slugs, including unusual ones. `content/guides/` preserves five valuable guide URLs. New editorial posts live in `content/blog/`. `scripts/bundle-content.mjs` packages local Markdown into a generated JSON module before development, tests, type checks, and builds, allowing runtime regeneration on Workers without filesystem access. The initial blog uses owner-requested editorial dates of November 19, 23, and 27; these posts were prepared during the restoration on November 27. Revision dates remain November 27. Existing guides retain their genuine original publication dates.

The old Node Guardians closure, LearnWeb3 suspension, DApp World DNS failure, and Chainlink grants 404 were checked and excluded. Cyfrin Updraft was in maintenance during inspection and was left out. Tutorials, videos, the old learn-and-earn listings, and grants sections were removed at the owner’s request, including their detail pages. On December 2, the owner approved restoring `/earn` with five current platforms: ETHGlobal, ETHStars, CryptoJobsList, Immunefi, and Giveth. These cover hackathons, jobs, security bounties, and project fundraising; individual openings and deadlines stay on their source platforms. Gitcoin remains excluded from this shortlist because its current site mainly curates funding references. The ZK Proofs ELI5 book was restored at `/books/zk-proofs-eli5`. Books and documentaries share `/books`; original `/movies` URLs permanently redirect to their matching book/film pages. ETH.sh and ETHSkills are developer resources. ETHStars, CryptoJobsList, and the ETH Community Store also appear in the homepage community section. The old Into the Bytecode Substack destination now points to an unrelated profile, so the listing uses the host's maintained interview archive.

`content/popularity.json` records the archived final-quarter, final-year, and lifetime metrics used for ranking. `scripts/analyze-plausible.py` regenerates it from the original local CSV export. Only outbound-click events are counted, avoiding double counting the custom-properties export; current and original resource URLs are combined where applicable. Reader favorites exclude historical media. Guides use final-year pageviews for ordering. The snapshot also records category pageviews and the top historical content pages. Merged documentary metrics include their original `/movies` paths.

`content/maintenance-review.json` records repository archive flags and last push dates. “Repository active” is a dated activity signal, not a promise of support. Original SVG logo and favicon assets are reused unchanged; the social image is the original `archive/legacy-site/assets/social.png`, copied unchanged. `/opengraph-image` permanently redirects to that static PNG, avoiding runtime filesystem reads. The original panel palette (`#C1E5FB`, `#B6C6C4`, `#CDCEE3`) and slate outlines (`#3C4A59`) come directly from `archive/legacy-site/src/components/panel.module.scss`; the bright theme-token treatment was removed.

`content/link-review.json` records the direct HTTP check of all 31 directory/community destinations: 28 returned 200, two IMDb pages returned 202, and CryptoJobsList returned a bot challenge (403). `content/community-review.json` records successful live content scrapes of all five requested additions, including CryptoJobsList. `content/editorial-review.json` records additional content checks and removals. Anti-bot responses and title-only checks are not represented as completed functional tests. Run `npm run check:links` for a new dated HTTP report when maintaining the collection. No recurring job has been scheduled.

Umami analytics load from `https://stats.westech.studio/script.js` in the shared root layout on every page, using website ID `87047ff9-e6a6-4091-86ee-4bf7dee8b68d`. Next.js loads the deferred script after hydration. The privacy page describes this analytics service. No analytics environment variable is required; the earlier unused Plausible loader was removed.

## Archived traffic

The original Plausible export covers August 25, 2021 through September 18, 2026. These are pageviews across all traffic sources, not current organic clicks.

| Category | Lifetime pageviews | Final year to September 18, 2026 |
| --- | ---: | ---: |
| Courses | 48,766 | 967 |
| Tutorials (removed) | 29,461 | 413 |
| Books | 27,566 | 547 |
| Code challenges | 23,214 | 405 |
| Starter kits | 20,686 | 283 |
| Developer resources | 18,621 | 210 |
| Documentaries (now in Books) | 15,099 | 303 |
| Podcasts | 9,820 | 130 |

The most-viewed retained resource pages were Mastering Ethereum (6,830 lifetime / 350 final year), Token Economy (2,255 / 105), CryptoZombies (2,054 / 126), and The Cryptopians (1,340 / 81). Guides were strong: the Solidity resource guide had 9,368 / 337 views and the beginner guide had 8,232 / 133. Popularity supports the selection; closed resources such as Buildspace stay excluded.

## Verification record

December 16 checklist release: all three content tests, TypeScript, the Cloudflare build, and six isolated publishing scenarios passed. Local and public HTTP verification each passed 87 checks across 63 sitemap pages. The installed Chromium 159.0.8154.58 was used through `/snap/bin/chromium` with a temporary profile; local and public browser checks covered the 20 controls, persisted progress, selected-item Markdown export, reset, invalid saved values, mobile overflow, homepage entry point, redirects, and page errors. The profile was removed after testing and analytics requests were blocked during verification. `browser-verification.json` records that run; the earlier browser blockers below are historical. The growth review records the GSC and backlink evidence behind this iteration.

December 9 infrastructure update: the three content tests, TypeScript check, Cloudflare build, and six isolated Workers publishing scenarios passed. Local and public HTTP verification each passed 85 checks across all 61 sitemap pages, including the three new articles and three developer-resource listings. The public homepage and articles also passed checks for the updated positioning, analytics script, and project banner. The HTTP verifier now consumes asset response bodies so completed checks exit cleanly. Browser QA remains blocked: the installed `/snap/bin/chromium` still reports the unpatched version 158.0.8127.36; no browser downloads or browser profiles were used.

December 2 Earn update: the content tests, TypeScript check, Cloudflare build, and all six isolated Workers publishing scenarios passed. Local Workers and public-domain verification each passed 79 HTTP checks across all 55 sitemap pages. The six new resource detail pages also passed checks for their approved outbound destinations, Umami configuration, and project banner. `content/earn-review.json` records the source content checks for the five earning/funding platforms and the restored ZK book. Browser verification remains blocked by the installed OS Chromium version.

The production build and independent TypeScript check passed. All three content/sanitization tests passed. The standalone production artifact passed 73 HTTP checks covering all 48 sitemap pages, crawler endpoints, missing routes, redirects, static assets, and unauthorized cache-refresh requests. An authorized refresh using a disposable local secret also passed. Six publishing integration scenarios passed with synthetic Outrank responses: new slugs, rendering and link sanitization, list/collision behavior, sitemap inclusion, updates after refresh, and missing/outage behavior. See `publishing-verification.json` for that record. The npm production dependency audit reported zero vulnerabilities. The real Outrank credential was verified with the official SDK, and the deployed Cloudflare Worker successfully refreshed its cache, rendered the blog, served the 48-URL XML sitemap, and returned 404 for a confirmed missing remote article. A first actual marketplace placement has not yet been published. After Cloudflare cutover on November 27, all 73 HTTP checks passed against the public domain: `/robots.txt` returns plain text and `/sitemap.xml` returns XML, and none of the 48 public sitemap pages carries a noindex header. All six additional publishing scenarios passed in the actual isolated Workers runtime; see `workers-publishing-verification.json`. The separate preview also passed 48 page and noindex-header checks; see `workers-preview-verification.json`. Local SEO checks also cover unique titles, descriptions, article Open Graph metadata, Organization/WebSite/Article/BreadcrumbList structured data, and all internal page links. See `verification.json` for the HTTP record; run `node scripts/smoke.mjs` against a local production server to repeat it.

Local browser QA is **blocked**, not passed. On November 27 the maintained launcher reported Chromium **158.0.8127.36**; Google's November 23 Linux stable/security release was **158.0.8127.88**. Follow the repository's browser rules after the OS package is updated: recheck currency, use `/snap/bin/chromium` with an isolated temporary profile, and never download Playwright-managed browsers. No temporary browser installation/profile was created.

Official references:

- [Cloudflare OpenNext deployment](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)
- [OpenNext caching](https://opennext.js.org/cloudflare/caching)
- [Outrank publisher requirements and terms](https://www.outrank.so/marketplace/publishers)
- [Outrank Next.js Blog integration](https://www.outrank.so/docs/nextjs-blog)
- [Tibo's November 27 post](https://x.com/tibo_maker/status/2126296775807860837)
- [November 23 Chrome security release](https://chromereleases.googleblog.com/2026/11/stable-channel-update-for-desktop_01734282054.html)
