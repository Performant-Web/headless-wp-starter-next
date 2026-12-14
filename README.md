# Headless WordPress starter for Next.js

A fast, search-friendly website in front of an ordinary WordPress and WooCommerce site. You keep editing in WordPress. Visitors get a Next.js site on Cloudflare Workers that loads almost instantly, and WordPress itself is never exposed to them.

- **Content:** pages, posts and products come from WordPress's built-in REST API and WooCommerce's Store API. No GraphQL or extra plugins needed.
- **Same URLs:** every page keeps its WordPress permalink, so moving to this site breaks no links or rankings.
- **SEO built in:** titles, descriptions, canonical URLs, JSON-LD structured data (Organization, BlogPosting, Product with price and stock), a sitemap, robots.txt, RSS, `llms.txt` for AI assistants, and a share image generated for every page.
- **Previews:** WordPress's Preview button shows drafts on the real site.
- **Publishing:** publishing in WordPress rebuilds the site in a minute or two, through one small must-use plugin.
- **One brand file:** name, colours, fonts, logo and menus live in `brand.config.ts`.

## How it fits together

```
 Editors ──▶ WordPress (cms.example.com)          Visitors ──▶ This site (example.com)
             pages, posts, products, media                      built from WordPress,
             cart, checkout, accounts ◀── "Add to cart" ─────── served by Cloudflare
             publish ──▶ deploy hook ──▶ rebuild
```

**The line between the two:** anything involving a password, a payment or someone's private data stays on WordPress (login, cart, checkout, orders, accounts). This site shows content and products and links to WordPress for those. WooCommerce, its payment plugins and WordPress's security updates keep handling the sensitive parts. You can theme WordPress's cart and checkout pages to match.

## Getting started

You need Node 22 or newer.

### 1. Try it with sample content (no WordPress needed)

```bash
npm ci
npm run dev:demo        # http://localhost:3000
```

This uses the saved responses in `tests/fixtures/wp`.

### 2. Point it at your WordPress

```bash
cp .env.example .env.local     # then set WP_URL to your WordPress address
npm run dev
```

WordPress needs pretty permalinks (Settings → Permalinks: anything but "Plain"). WooCommerce is optional: without it, the shop is simply left out.

### 3. Make it yours

Fill in `brand.config.ts`, using [BRAND-TODO.md](BRAND-TODO.md) as the checklist. Replace `public/logo.svg`. For different fonts, see the note in `app/fonts.ts`.

### 4. Connect WordPress and deploy

- [docs/WORDPRESS.md](docs/WORDPRESS.md): the bridge plugin (previews and rebuilds), the preview login, and moving WordPress to a subdomain.
- [docs/DEPLOY.md](docs/DEPLOY.md): Cloudflare Workers Builds, settings, deploy hooks and the domain.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server against `WP_URL` |
| `npm run dev:demo` | Development server with the sample content |
| `npm run build` | Production build (reads all content from WordPress) |
| `npm run build:demo` | Production build from the sample content |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Unit tests |
| `npm run test:build` | Checks on the built site (after `build:demo`) |
| `npm run preview` | Build for Cloudflare Workers and run it locally in workerd |

## Where things are

```
brand.config.ts        everything brand-specific
app/                   routes: home, [...slug] (every WordPress URL), sitemap, robots,
                       llms.txt, feed.xml, og/ (share images), preview (drafts)
components/            header, footer, cards, the views for pages, posts and products
lib/wp/                the only code that talks to WordPress: client, mapping, content
lib/seo.ts             titles, sitemap, robots, llms.txt, RSS, structured data
wordpress/             headless-bridge.php, the must-use plugin for WordPress
tests/                 unit tests, sample WordPress responses, checks on the build
```

## What's deliberately not here (yet)

- **Headless cart, checkout and accounts.** These stay on WordPress (see the line above). They can move over later, one piece at a time, if there's a reason to.
- **Live prices and stock between builds.** Product pages are rebuilt when a product is saved or its stock status changes, which suits most catalogues. A shop with fast-moving stock should load stock in the browser from the Store API.
- **Pagination on listings.** Fine up to a few hundred posts or products.
- **Menus from WordPress.** Core's menus API needs a login; menus live in `brand.config.ts`.

## Licence

Not chosen yet for the Next.js code: the repository is public as a template while the owner picks a licence (MIT is the likely choice, as for `sitesignals`). Until a `LICENSE` file exists, the code is all-rights-reserved by default; ask before reusing it beyond GitHub's template feature. `wordpress/headless-bridge.php` is GPL-2.0-or-later, as WordPress plugins are. Bundled fonts are under the SIL Open Font License (`app/fonts/*.OFL.txt`).
