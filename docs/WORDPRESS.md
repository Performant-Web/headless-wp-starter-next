# Connecting WordPress

What WordPress needs for this site: pretty permalinks, the bridge plugin, a preview login, and (when you go live) its own address.

## 1. Permalinks

Settings → Permalinks: any structure except "Plain". This site serves every page at the path of its WordPress permalink, so the structure you choose is the structure visitors see.

## 2. The bridge plugin

Copy `wordpress/headless-bridge.php` to `wp-content/mu-plugins/` on the WordPress server. It's a must-use plugin, so it's always on and can't be switched off by accident. It does three things, each off until its setting is in `wp-config.php`:

| Setting in wp-config.php | What it turns on |
|---|---|
| `HEADLESS_FRONTEND_URL` and `HEADLESS_PREVIEW_SECRET` | WordPress's **Preview** button opens the draft on this site |
| `HEADLESS_DEPLOY_HOOK` | Publishing, updating, unpublishing or trashing a post, page or product (and a product's stock changing) **rebuilds this site** |
| `HEADLESS_PREVIEW_PUBLISHED` | Previews also show **unsaved edits to published pages** (see below) |

```php
define( 'HEADLESS_FRONTEND_URL', 'https://example.com' );
define( 'HEADLESS_PREVIEW_SECRET', '…' );   // the same value as PREVIEW_SECRET on the site: openssl rand -hex 24
define( 'HEADLESS_DEPLOY_HOOK', 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/…' );
```

These are secrets: keep them in `wp-config.php`, never in a post, a page or the repository.

Other changes, like menus or a renamed category, don't trigger a rebuild by themselves. Saving any page will, or run `wp eval "do_action( 'headless_bridge_rebuild' );"`.

## 3. The preview login

Previews read drafts with a WordPress login, never a person's.

1. Users → Add New: a user such as `site-preview`, with the role **Headless previewer**. The bridge plugin adds that role: it can read and edit drafts, but can't publish, delete, upload or change settings.
2. Edit that user → **Application Passwords** → add one named "website". WordPress shows it once.
3. Set `WP_USER` and `WP_APP_PASSWORD` on the site (Cloudflare: Worker → Settings → Variables and Secrets, as secrets).

WordPress only accepts application passwords over HTTPS. A local test site needs `define( 'WP_ENVIRONMENT_TYPE', 'local' );`.

**Unsaved edits to published pages.** When you edit a page that's already live and press Preview, WordPress keeps your changes in an autosave. Only a user allowed to *edit published content* can read it. That's off by default, because the preview login could then change live pages (still never publish or delete). Without it, the preview shows the live version with a note saying so; drafts always preview fully. To turn it on: `define( 'HEADLESS_PREVIEW_PUBLISHED', true );`. Switching it back off takes the permission away again.

## 4. Writing drafts from outside (optional)

To have drafts written for you (by an agent, a script or another tool), give that tool its **own** user with the **Contributor** role and its own application password. A Contributor can create drafts but can't publish them, so every post still goes live only when a person publishes it in WordPress.

## 5. Going live: WordPress moves to a subdomain

Today WordPress probably answers at your main domain. When this site goes live, it takes the main domain and WordPress moves to its own address, for example `cms.example.com`:

1. In WordPress: Settings → General: set both addresses to `https://cms.example.com`. (Or set `WP_HOME` and `WP_SITEURL` in `wp-config.php`.)
2. Point `cms.example.com` at the WordPress server, with HTTPS.
3. Set `WP_URL=https://cms.example.com` on the site, and point the main domain at the Worker (docs/DEPLOY.md).
4. Links inside your content that still use the old address are fine: the site rewrites any link to the WordPress address into a link to the same page here.

The cart, checkout and account pages stay on WordPress. Visitors who type `example.com/cart` are sent to `cms.example.com/cart`.

## Plugins

Plugins that only change how WordPress's own theme looks (page builders, theme add-ons, caching, image optimisation for the theme) do nothing for this site. Removing them makes WordPress lighter and safer. Keep what manages content or the shop: WooCommerce and its payment gateways, custom fields, media (e.g. Cloudinary), forms, SEO data, security, backups.

**Page builders:** pages built with a page builder store layout the REST API can't reproduce faithfully. Rebuild those pages in the block editor, or as pages in this site's code.
