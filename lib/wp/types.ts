// The site's own shapes for WordPress content. lib/wp/map.ts turns the REST
// API's responses into these, so pages and components never see raw API
// fields and a change on the WordPress side is fixed in one place.

export type Image = {
	src: string;
	alt: string;
	width?: number;
	height?: number;
};

type Base = {
	id: number;
	slug: string;
	/** The URL path on this site, from the WordPress permalink: "/about", "/2026/05/hello". Home is "/". */
	path: string;
	title: string;
	/** Rendered HTML from WordPress, with links to this site made relative (lib/wp/html.ts). */
	html: string;
	/** Plain text, for descriptions and cards. */
	excerpt: string;
	/** ISO 8601 dates (GMT). */
	published: string;
	modified: string;
	image?: Image;
	status: string;
};

export type WpPage = Base & { kind: 'page'; parentId: number; menuOrder: number };

export type WpPost = Base & {
	kind: 'post';
	author?: string;
	categories: Term[];
	tags: Term[];
};

export type Term = { id: number; name: string; slug: string };

export type Price = {
	/** In major units: 129.99. */
	amount: number;
	regular: number;
	currency: string;
	onSale: boolean;
	/** "$129.99", formatted by WooCommerce's own settings. */
	display: string;
	/** The regular price, formatted the same way (shown struck through on sale). */
	regularDisplay: string;
};

export type WpProduct = Base & {
	kind: 'product';
	sku: string;
	price?: Price;
	inStock: boolean;
	purchasable: boolean;
	images: Image[];
	categories: Term[];
	/** The product on WordPress: where cart and checkout happen. */
	wordpressUrl: string;
	/** WooCommerce's add-to-cart link (adds it and goes to the cart on WordPress). */
	addToCartUrl?: string;
};

export type Entry = WpPage | WpPost | WpProduct;

/** What the WordPress site says about itself (GET /wp-json/). */
export type SiteInfo = {
	name: string;
	description: string;
	/** The WordPress address (where the API, cart and checkout live). */
	url: string;
	hasWooCommerce: boolean;
};
