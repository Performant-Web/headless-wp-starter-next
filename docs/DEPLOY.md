# Deploying to Cloudflare

The site runs on Cloudflare Workers. Cloudflare **Workers Builds** builds and deploys it from GitHub, so no Cloudflare token is ever stored in GitHub.

## 1. Create the Worker

1. Cloudflare dashboard → Workers & Pages → Create → **Import a repository**, and pick this repository.
2. **Build command:** `npx opennextjs-cloudflare build`. **Deploy command:** `npx wrangler deploy`. **Previews deploy command** (other branches): `npx wrangler preview`. Before any upload, `wrangler.jsonc`'s `build.command` fills OpenNext's page cache (scripts/populate-static-cache.mjs); without it the Worker would ask WordPress for every page.
3. The Worker's name must match `name` in `wrangler.jsonc`.

## 2. Settings

Pages are built from WordPress, so the **build** needs `WP_URL` too:

| Where | Name | Value |
|---|---|---|
| Builds → Variables (build time) | `WP_URL` | `https://cms.example.com` |
| Settings → Variables and Secrets | `WP_URL` | the same |
| Settings → Variables and Secrets (secret) | `WP_USER` | the preview user (docs/WORDPRESS.md) |
| Settings → Variables and Secrets (secret) | `WP_APP_PASSWORD` | its application password |
| Settings → Variables and Secrets (secret) | `PREVIEW_SECRET` | the same value as `HEADLESS_PREVIEW_SECRET` in wp-config.php |

`keep_vars` in `wrangler.jsonc` stops a deploy removing settings made in the dashboard.

## 3. Rebuild when WordPress publishes

Worker → Settings → Builds → **Deploy Hooks** → create one for the `main` branch. Copy its URL into `wp-config.php` as `HEADLESS_DEPLOY_HOOK`. Each publish asks for a build. Cloudflare queues bursts, so nothing is lost when several changes come at once.

## 4. Preview URLs

Every branch other than `main` gets its own preview URL. Those builds are never indexed: noindex on every page, robots.txt closed, an empty sitemap (lib/env.ts). Putting them behind Cloudflare Access keeps them private.

## 5. The domain

Worker → Settings → Domains & Routes → add your domain. Do this when WordPress has moved to its own subdomain (docs/WORDPRESS.md, step 5).

## Before going live

- [ ] `brand.config.ts` filled in, with `url` set to the real domain (canonical URLs and the sitemap use it)
- [ ] Build variable `WP_URL` set; a build from `main` succeeds
- [ ] The bridge plugin installed; Preview opens drafts on the site; publishing starts a build
- [ ] Old URLs checked: spot-check that WordPress's sitemap URLs all answer here
- [ ] Search Console: the domain property verified, `/sitemap.xml` submitted
