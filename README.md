# useWeb3

The active website is **https://www.useweb3.xyz**.

- **[`website/`](website/README.md)** — the active Next.js application, deployed to Cloudflare Workers. Run development and deployment commands from this directory.
- **[`archive/legacy-site/`](archive/legacy-site/ARCHIVE.md)** — the preserved original website, content, assets, tools, and configuration.

```sh
cd website
npm ci
npm run dev
```

See [`website/README.md`](website/README.md) for deployment, Outrank publishing, analytics, and verification records.

There are **no active GitHub Actions workflows**. All 13 legacy workflows are preserved in `archive/legacy-site/.github/workflows/` with a `.disabled` suffix. The old Vercel cron configuration is also archived. Deployment is manual through Wrangler; Outrank handles marketplace publishing independently.
