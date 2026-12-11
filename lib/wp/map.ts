// REST API responses → the site's types (lib/wp/types.ts). Pure functions,
// so tests cover them with saved responses (tests/fixtures/wp).
import { prepareHtml } from './html.ts';
import { decodeEntities, excerptText, pathFromLink } from './text.ts';
import type { Image, Price, Term, WpPage, WpPost, WpProduct } from './types.ts';

type Rendered = { rendered: string; protected?: boolean };

type RawMedia = { source_url?: string; alt_text?: string; media_details?: { width?: number; height?: number } };
type RawTerm = { id: number; name: string; slug: string; taxonomy?: string };

/** A page or post from /wp/v2/pages or /wp/v2/posts, fetched with _embed. */
export type RawEntry = {
	id: number;
	slug: string;
	status: string;
	link: string;
	date_gmt: string;
	modified_gmt: string;
	title: Rendered;
	content: Rendered;
	excerpt: Rendered;
	parent?: number;
	menu_order?: number;
	_embedded?: {
		'wp:featuredmedia'?: RawMedia[];
		author?: { name?: string }[];
		'wp:term'?: RawTerm[][];
	};
};

/** A product from the WooCommerce Store API (/wc/store/v1/products). */
export type RawProduct = {
	id: number;
	name: string;
	type?: string;
	slug: string;
	permalink: string;
	sku?: string;
	short_description?: string;
	description?: string;
	on_sale?: boolean;
	is_in_stock?: boolean;
	is_purchasable?: boolean;
	prices?: {
		price?: string;
		regular_price?: string;
		currency_code?: string;
		currency_minor_unit?: number;
		currency_prefix?: string;
		currency_suffix?: string;
		currency_decimal_separator?: string;
		currency_thousand_separator?: string;
	};
	images?: { src: string; alt?: string; name?: string }[];
	categories?: { id: number; name: string; slug: string }[];
	add_to_cart?: { url?: string };
};

export type MapContext = { wordpressUrl: string };

/** Dates from WordPress's *_gmt fields (no zone) as ISO 8601 UTC. */
export function isoDate( gmt: string | undefined ): string {
	return gmt ? `${ gmt.replace( /Z$/, '' ) }Z` : '';
}

function basePath( wordpressUrl: string ): string {
	try {
		return new URL( wordpressUrl ).pathname;
	} catch {
		return '/';
	}
}

function featuredImage( raw: RawEntry ): Image | undefined {
	const media = raw._embedded?.[ 'wp:featuredmedia' ]?.[ 0 ];
	if ( ! media?.source_url ) {
		return undefined;
	}
	return {
		src: media.source_url,
		alt: decodeEntities( media.alt_text ?? '' ),
		...( media.media_details?.width ? { width: media.media_details.width, height: media.media_details.height } : {} ),
	};
}

function terms( raw: RawEntry, taxonomy: string ): Term[] {
	return ( raw._embedded?.[ 'wp:term' ] ?? [] )
		.flat()
		.filter( ( t ) => t.taxonomy === taxonomy )
		.map( ( t ) => ( { id: t.id, name: decodeEntities( t.name ), slug: t.slug } ) );
}

function common( raw: RawEntry, ctx: MapContext ) {
	const html = raw.content.protected ? '' : prepareHtml( raw.content.rendered, ctx );
	return {
		id: raw.id,
		slug: raw.slug,
		path: pathFromLink( raw.link, basePath( ctx.wordpressUrl ) ),
		title: decodeEntities( raw.title.rendered ),
		html,
		excerpt: excerptText( raw.excerpt.rendered || raw.content.rendered ),
		published: isoDate( raw.date_gmt ),
		modified: isoDate( raw.modified_gmt ),
		status: raw.status,
		...( featuredImage( raw ) ? { image: featuredImage( raw ) } : {} ),
	};
}

export function mapPage( raw: RawEntry, ctx: MapContext ): WpPage {
	return { kind: 'page', ...common( raw, ctx ), parentId: raw.parent ?? 0, menuOrder: raw.menu_order ?? 0 };
}

export function mapPost( raw: RawEntry, ctx: MapContext ): WpPost {
	const author = raw._embedded?.author?.[ 0 ]?.name;
	return {
		kind: 'post',
		...common( raw, ctx ),
		...( author ? { author } : {} ),
		categories: terms( raw, 'category' ),
		tags: terms( raw, 'post_tag' ),
	};
}

/** "1234.5" with WooCommerce's separators: "1,234.50". */
export function formatAmount( minor: number, decimals: number, decimalSep = '.', thousandSep = ',' ): string {
	const fixed = ( minor / 10 ** decimals ).toFixed( decimals );
	const [ whole, frac ] = fixed.split( '.' );
	const grouped = whole.replace( /\B(?=(\d{3})+(?!\d))/g, thousandSep );
	return frac ? `${ grouped }${ decimalSep }${ frac }` : grouped;
}

/** The Store API's prices (strings in minor units: "12999" with 2 decimals) as a Price. */
export function mapPrice( prices: RawProduct[ 'prices' ], onSale = false ): Price | undefined {
	if ( ! prices?.price || ! /^\d+$/.test( prices.price ) ) {
		return undefined;
	}
	const decimals = prices.currency_minor_unit ?? 2;
	const minor = Number( prices.price );
	const regularMinor = /^\d+$/.test( prices.regular_price ?? '' ) ? Number( prices.regular_price ) : minor;
	const show = ( m: number ) => `${ prices.currency_prefix ?? '' }${ formatAmount( m, decimals, prices.currency_decimal_separator, prices.currency_thousand_separator ) }${ prices.currency_suffix ?? '' }`;
	return {
		amount: minor / 10 ** decimals,
		regular: regularMinor / 10 ** decimals,
		currency: prices.currency_code ?? '',
		onSale: onSale && regularMinor > minor,
		display: show( minor ),
		regularDisplay: show( regularMinor ),
	};
}

/** WooCommerce's cart page. Change it if your cart page has another slug. */
export const CART_PATH = '/cart/';

/** A link that adds one of a simple product to the cart and shows the cart, on WordPress. */
export function cartUrl( wordpressUrl: string, productId: number ): string {
	return `${ wordpressUrl.replace( /\/+$/, '' ) }${ CART_PATH }?add-to-cart=${ productId }`;
}

export function mapProduct( raw: RawProduct, ctx: MapContext ): WpProduct {
	const description = raw.description || raw.short_description || '';
	const images: Image[] = ( raw.images ?? [] ).map( ( i ) => ( { src: i.src, alt: decodeEntities( i.alt || i.name || '' ) } ) );
	const price = mapPrice( raw.prices, raw.on_sale );
	// The Store API's own add_to_cart.url is relative to the API request
	// (".../wc/store/v1/products?add-to-cart=14"), so it can't be linked to.
	// Simple products are added on the cart page instead; others (variable,
	// grouped) need choices made on their WordPress product page.
	const addToCartUrl = raw.is_purchasable && ( raw.type ?? 'simple' ) === 'simple' ? cartUrl( ctx.wordpressUrl, raw.id ) : undefined;
	return {
		kind: 'product',
		id: raw.id,
		slug: raw.slug,
		path: pathFromLink( raw.permalink, basePath( ctx.wordpressUrl ) ),
		title: decodeEntities( raw.name ),
		html: prepareHtml( description, ctx ),
		excerpt: excerptText( raw.short_description || description ),
		// The Store API has no dates for products.
		published: '',
		modified: '',
		status: 'publish',
		...( images[ 0 ] ? { image: images[ 0 ] } : {} ),
		sku: raw.sku ?? '',
		...( price ? { price } : {} ),
		inStock: raw.is_in_stock ?? true,
		purchasable: raw.is_purchasable ?? false,
		images,
		categories: ( raw.categories ?? [] ).map( ( c ) => ( { id: c.id, name: decodeEntities( c.name ), slug: c.slug } ) ),
		wordpressUrl: raw.permalink,
		...( addToCartUrl ? { addToCartUrl } : {} ),
	};
}
