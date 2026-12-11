# Brand checklist

What makes a copy of this starter **yours**. Gather these, then fill in `brand.config.ts` and replace the files named below. Tick them off as they're done. Until then the site works, with placeholders.

The words matter more than the colours. Name, line, summary and voice come out of a conversation with the owner (what the business does, for whom, why it's different, in their own words), not from a template.

## Identity

- [ ] **Name** as customers say it → `brand.name`
- [ ] **One line**: what you do, for whom → `brand.tagline` (home page title, share image)
- [ ] **Two-sentence summary** → `brand.summary` (search results, llms.txt)
- [ ] **Production domain** → `brand.url`
- [ ] **Language and region** (en-CA, en-US, fr-CA…) → `brand.language`
- [ ] **Currency**, if WooCommerce doesn't set it → `brand.currency`

## Look

- [ ] **Logo, SVG** (horizontal, for the header) → `public/logo.svg`, size in `brand.logo`
- [ ] **Logo, square PNG**, 512 × 512 or larger: Google prefers a raster logo for search results → `public/logo.png`, then point `organizationJsonLd()` in `lib/seo.ts` at it
- [ ] **Favicon / app icon**, square SVG or PNG → `app/icon.svg` or `app/icon.png` (Next picks it up)
- [ ] **Colours**: main brand colour, text on it, body text, secondary text, background, panels, borders → `brand.colors`
- [ ] **Fonts**: heading and body, with licences that allow self-hosting → `.woff2` files in `app/fonts/` and their paths in `app/fonts.ts`, plus `.woff` copies in `assets/og/` named in `lib/og.tsx` for share images
- [ ] **Photography**: real people, products and job sites beat stock every time

## Words

- [ ] **Voice**: three or four words for how you sound, and words you'd never use
- [ ] **Menus** → `brand.nav`, `brand.footer`
- [ ] **Share image calls to action** → `brand.shareCta`
- [ ] **Contact details** for the contact page: how people should reach you, and how fast you answer

## Presence elsewhere

- [ ] **Profiles**: LinkedIn, YouTube, Instagram, Facebook… full URLs → `brand.sameAs` (structured data)
- [ ] **Google Business Profile**, if you serve an area
- [ ] **Search Console**: domain property verified, sitemap submitted (docs/DEPLOY.md)

## Proof

- [ ] **Claims you can back with numbers**: time saved, cost saved, tests passed. Every claim on the site should have one.
- [ ] **Customer stories**, with permission to name them
- [ ] **Certifications, test reports, spec sheets**, as files people can download
