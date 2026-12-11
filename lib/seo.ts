// What search engines, feeds and AI assistants read: titles, the sitemap,
// robots.txt, llms.txt, RSS and JSON-LD structured data, all built from the
// same content as the pages. Pure functions: tests cover them, and the files
// under app/ only call them.
import { brand } from '../brand.config.ts';
import type { Entry, WpPost, WpProduct } from './wp/types.ts';

export function absolute( path: string ): string {
	return new URL( path, brand.url ).href.replace( /\/$/, path === '/' ? '/' : '' );
}

/** The <title>: "Page | Brand" when it fits in 60 characters and doesn't already name the brand. */
export function pageTitle( title: string ): string {
	if ( ! title ) {
		return brand.name;
	}
	if ( title.toLowerCase().includes( brand.name.toLowerCase() ) ) {
		return title;
	}
	const full = `${ title } | ${ brand.name }`;
	return full.length <= 60 ? full : title;
}

/** The meta description: the entry's excerpt, else the site summary. At most 160 characters (excerptText cuts it). */
export function metaDescription( entry?: { excerpt: string } ): string {
	return entry?.excerpt || brand.summary;
}

/** The share image for a page: /og/<key>.png, made at build time (app/og/[file]/route.tsx). */
export function ogImageFor( key: string, alt: string ) {
	return { url: `/og/${ key }.png`, width: 1200, height: 630, alt };
}

/** A stable key per entry for its share image file: "post-12". */
export function ogKey( entry: Pick<Entry, 'kind' | 'id'> ): string {
	return `${ entry.kind }-${ entry.id }`;
}

export type SitemapEntry = { url: string; lastModified?: string };

/** /sitemap.xml: home, the listings, then every entry. Preview builds list nothing. */
export function sitemapEntries( entries: Entry[], listings: string[], { preview }: { preview: boolean } ): SitemapEntry[] {
	if ( preview ) {
		return [];
	}
	const rest = entries
		.map( ( e ) => ( { url: absolute( e.path ), ...( e.modified ? { lastModified: e.modified } : {} ) } ) )
		.sort( ( a, b ) => a.url.localeCompare( b.url ) );
	return [ { url: absolute( '/' ) }, ...listings.map( ( p ) => ( { url: absolute( p ) } ) ), ...rest ];
}

export type RobotsRules = { rules: { userAgent: string; allow?: string; disallow?: string | string[] }[]; sitemap?: string };

/** /robots.txt: everyone may crawl, AI crawlers included, except /api/ and previews. Preview builds: nobody. */
export function robotsRules( { preview }: { preview: boolean } ): RobotsRules {
	if ( preview ) {
		return { rules: [ { userAgent: '*', disallow: '/' } ] };
	}
	return { rules: [ { userAgent: '*', allow: '/', disallow: [ '/api/', '/preview/' ] } ], sitemap: absolute( '/sitemap.xml' ) };
}

/** /llms.txt (llmstxt.org): the site in a paragraph, then its pages, one line each, by kind. */
export function llmsTxt( entries: Entry[], { preview }: { preview: boolean } ): string {
	const out = [ `# ${ brand.name }`, '', `> ${ brand.summary }`, '' ];
	if ( preview ) {
		return out.join( '\n' );
	}
	out.push( '## Start here', '', `- [Home](${ absolute( '/' ) }): ${ brand.tagline }`, `- [Sitemap](${ absolute( '/sitemap.xml' ) }): every page search engines may list.`, '' );
	const sections: [ string, Entry[ 'kind' ] ][] = [ [ 'Products', 'product' ], [ 'Pages', 'page' ], [ 'Blog', 'post' ] ];
	for ( const [ name, kind ] of sections ) {
		const items = entries.filter( ( e ) => e.kind === kind ).sort( ( a, b ) => a.path.localeCompare( b.path ) );
		if ( ! items.length ) {
			continue;
		}
		out.push( `## ${ name }`, '' );
		for ( const e of items ) {
			out.push( `- [${ e.title }](${ absolute( e.path ) })${ e.excerpt ? `: ${ e.excerpt }` : '' }` );
		}
		out.push( '' );
	}
	return out.join( '\n' );
}

/** Escapes text for XML element content and attributes. */
export function xmlEscape( s: string ): string {
	return s.replace( /&/g, '&amp;' ).replace( /</g, '&lt;' ).replace( />/g, '&gt;' ).replace( /"/g, '&quot;' ).replace( /'/g, '&apos;' );
}

/** RSS 2.0 for the blog: the newest 50 posts. */
export function rssXml( posts: WpPost[] ): string {
	const items = [ ...posts ].sort( ( a, b ) => b.published.localeCompare( a.published ) ).slice( 0, 50 );
	const self = absolute( '/feed.xml' );
	const lines = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		'<channel>',
		`<title>${ xmlEscape( `${ brand.name } blog` ) }</title>`,
		`<link>${ absolute( brand.paths.blog ) }</link>`,
		`<description>${ xmlEscape( brand.summary ) }</description>`,
		`<language>${ brand.language }</language>`,
		`<atom:link href="${ self }" rel="self" type="application/rss+xml"/>`,
	];
	if ( items[ 0 ] ) {
		lines.push( `<lastBuildDate>${ new Date( items[ 0 ].modified || items[ 0 ].published ).toUTCString() }</lastBuildDate>` );
	}
	for ( const p of items ) {
		lines.push(
			'<item>',
			`<title>${ xmlEscape( p.title ) }</title>`,
			`<link>${ absolute( p.path ) }</link>`,
			`<guid isPermaLink="true">${ absolute( p.path ) }</guid>`,
			...( p.published ? [ `<pubDate>${ new Date( p.published ).toUTCString() }</pubDate>` ] : [] ),
			...( p.excerpt ? [ `<description>${ xmlEscape( p.excerpt ) }</description>` ] : [] ),
			'</item>'
		);
	}
	lines.push( '</channel>', '</rss>', '' );
	return lines.join( '\n' );
}

const ORG_ID = () => `${ absolute( '/' ) }#organization`;
const SITE_ID = () => `${ absolute( '/' ) }#website`;

/** `Organization`: on every page, by reference to one id. */
export function organizationJsonLd() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID(),
		name: brand.name,
		url: absolute( '/' ),
		logo: { '@type': 'ImageObject', url: absolute( brand.logo.src ) },
		...( brand.sameAs.length ? { sameAs: brand.sameAs } : {} ),
	};
}

/** Home: `WebSite` and `Organization`. */
export function homeJsonLd() {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{ '@type': 'WebSite', '@id': SITE_ID(), url: absolute( '/' ), name: brand.name, description: brand.summary, publisher: { '@id': ORG_ID() }, inLanguage: brand.language },
			organizationJsonLd(),
		],
	};
}

/** A listing page (blog, products): `CollectionPage`. */
export function listingJsonLd( path: string, name: string ) {
	const url = absolute( path );
	return {
		'@context': 'https://schema.org',
		'@graph': [ { '@type': 'CollectionPage', '@id': `${ url }#page`, url, name, isPartOf: { '@id': SITE_ID() }, inLanguage: brand.language }, organizationJsonLd() ],
	};
}

function productNode( p: WpProduct, url: string ) {
	return {
		'@type': 'Product',
		'@id': `${ url }#product`,
		name: p.title,
		url,
		...( p.excerpt ? { description: p.excerpt } : {} ),
		...( p.sku ? { sku: p.sku } : {} ),
		...( p.images.length ? { image: p.images.map( ( i ) => absolute( i.src ) ) } : {} ),
		brand: { '@id': ORG_ID() },
		// Offers only with a real price: Google rejects a Product offer without one.
		...( p.price
			? {
				offers: {
					'@type': 'Offer',
					url,
					price: p.price.amount.toFixed( 2 ),
					priceCurrency: p.price.currency || brand.currency,
					availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
				},
			}
			: {} ),
	};
}

/** An entry's JSON-LD, built from its data, never hand-written. */
export function entryJsonLd( entry: Entry ) {
	const url = absolute( entry.path );
	const page: Record<string, unknown> = {
		'@type': entry.kind === 'post' ? 'BlogPosting' : entry.kind === 'product' ? 'ItemPage' : 'WebPage',
		'@id': `${ url }#page`,
		url,
		name: entry.title,
		...( entry.excerpt ? { description: entry.excerpt } : {} ),
		inLanguage: brand.language,
		isPartOf: { '@id': SITE_ID() },
	};
	const graph: Record<string, unknown>[] = [ page, organizationJsonLd() ];
	if ( entry.kind === 'post' ) {
		Object.assign( page, {
			headline: entry.title,
			...( entry.published ? { datePublished: entry.published } : {} ),
			...( entry.modified ? { dateModified: entry.modified } : {} ),
			...( entry.author ? { author: { '@type': 'Person', name: entry.author } } : { author: { '@id': ORG_ID() } } ),
			publisher: { '@id': ORG_ID() },
			mainEntityOfPage: url,
			image: absolute( entry.image?.src ?? ogImageFor( ogKey( entry ), entry.title ).url ),
		} );
	}
	if ( entry.kind === 'product' ) {
		page.mainEntity = { '@id': `${ url }#product` };
		graph.push( productNode( entry, url ) );
	}
	return { '@context': 'https://schema.org', '@graph': graph };
}
