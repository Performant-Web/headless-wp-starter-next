// Everything that makes this site yours, in one file. The pages, the share
// images, the structured data and the colours all read from here, so a new
// brand is an edit to this file (plus a logo in public/ and fonts in
// app/fonts.ts), not a hunt through components. BRAND-TODO.md lists what to
// collect before filling it in.
//
// Values marked TODO are placeholders: the site works with them, but they
// say nothing about you yet.

export type NavLink = { label: string; href: string };

export const brand = {
	/** The name people know you by. Shown in titles, the header and share images. */
	name: 'Your Company', // TODO
	/** The production address, no trailing slash. Canonical URLs, the sitemap and feeds use it. */
	url: 'https://example.com', // TODO
	/** One short line: what you do, for whom. Home's title and share card use it. */
	tagline: 'A short line about what you do.', // TODO
	/** Two sentences for search results, llms.txt and the home page. */
	summary: 'Who you help and how. Keep it plain and specific: what someone gets from you.', // TODO
	/** BCP 47 language tag for <html lang> and feeds. */
	language: 'en-CA',
	/** Currency for prices when WooCommerce doesn't say (it normally does). */
	currency: 'CAD',

	/** Colours as hex. `accent` is your main brand colour (buttons, links). */
	colors: {
		accent: '#267E03', // TODO
		accentText: '#FFFFFF', // text on the accent colour
		ink: '#1B1F1A', // body text
		muted: '#5B6358', // secondary text
		paper: '#FFFFFF', // page background
		surface: '#F1F3EF', // cards and panels
		line: '#D9DED5', // borders
	},

	// Fonts: app/fonts.ts (self-hosted files in app/fonts/; share images use assets/og/).

	/** The logo in public/ (SVG preferred). Used in the header and the Organization's structured data. */
	logo: { src: '/logo.svg', width: 160, height: 40, alt: 'Your Company' }, // TODO

	/** Profiles elsewhere (LinkedIn, YouTube…), full https URLs. Fills `sameAs` in structured data. */
	sameAs: [] as string[],

	/** The top bar. Keep it short: five or six links. */
	nav: [
		{ label: 'Shop', href: '/shop' },
		// Links to what stays on WordPress start with "wp:" (lib/links.ts):
		// { label: 'Cart', href: 'wp:/cart/' },
		{ label: 'Blog', href: '/blog' },
		{ label: 'Contact', href: '/contact' },
	] as NavLink[],

	/** Footer links, by column. */
	footer: [
		{ heading: 'Company', links: [ { label: 'About', href: '/about' }, { label: 'Contact', href: '/contact' } ] },
		{ heading: 'Resources', links: [ { label: 'Blog', href: '/blog' }, { label: 'Shop', href: '/shop' } ] },
	] as { heading: string; links: NavLink[] }[],

	/**
	 * Where the listing pages live. "/shop" is WooCommerce's own default, so
	 * existing links keep working. Posts and products keep the URL WordPress
	 * gives them (their permalink), so moving to this site breaks no links.
	 */
	paths: {
		blog: '/blog',
		products: '/shop',
	},

	/** The call to action on share images, by kind of page. */
	shareCta: {
		home: 'Visit the site',
		page: 'Read more',
		post: 'Read the post',
		product: 'See the product',
		list: 'Browse',
	} as Record<string, string>,
};

export type Brand = typeof brand;
