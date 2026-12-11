// lib/seo.ts: what search engines, feeds and assistants read.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { brand } from '../brand.config.ts';
import { entryJsonLd, llmsTxt, pageTitle, robotsRules, rssXml, sitemapEntries, xmlEscape } from '../lib/seo.ts';

const post = { kind: 'post', id: 1, slug: 'a', path: '/blog/a', title: 'A <post>', html: '', excerpt: 'About & more', published: '2026-11-02T14:00:00Z', modified: '2026-11-03T10:00:00Z', status: 'publish', categories: [], tags: [], author: 'Sam' };
const page = { kind: 'page', id: 2, slug: 'about', path: '/about', title: 'About', html: '', excerpt: '', published: '', modified: '2026-11-01T00:00:00Z', status: 'publish', parentId: 0, menuOrder: 0 };
const product = { kind: 'product', id: 3, slug: 'kit', path: '/product/kit', title: 'Kit', html: '', excerpt: 'A kit', published: '', modified: '', status: 'publish', sku: 'K1', inStock: false, purchasable: true, images: [ { src: '/sample/p.svg', alt: '' } ], categories: [], wordpressUrl: 'https://cms/product/kit/', price: { amount: 10, regular: 10, currency: 'CAD', onSale: false, display: '$10.00', regularDisplay: '$10.00' } };

test( 'titles name the brand once, and only when they fit', () => {
	assert.equal( pageTitle( 'About' ), `About | ${ brand.name }` );
	assert.equal( pageTitle( `${ brand.name } pricing` ), `${ brand.name } pricing` );
	const long = 'x'.repeat( 58 );
	assert.equal( pageTitle( long ), long );
	assert.equal( pageTitle( '' ), brand.name );
} );

test( 'sitemap: home, listings, then entries; nothing on previews', () => {
	const urls = sitemapEntries( [ post, page ], [ '/blog' ], { preview: false } ).map( ( e ) => e.url );
	assert.deepEqual( urls, [ `${ brand.url }/`, `${ brand.url }/blog`, `${ brand.url }/about`, `${ brand.url }/blog/a` ] );
	assert.deepEqual( sitemapEntries( [ post ], [], { preview: true } ), [] );
} );

test( 'robots: open with a sitemap; previews closed', () => {
	assert.equal( robotsRules( { preview: false } ).sitemap, `${ brand.url }/sitemap.xml` );
	assert.deepEqual( robotsRules( { preview: true } ).rules, [ { userAgent: '*', disallow: '/' } ] );
} );

test( 'llms.txt lists products, pages and posts; previews list nothing', () => {
	const txt = llmsTxt( [ post, page, product ], { preview: false } );
	assert.match( txt, /## Products\n\n- \[Kit\]\(.*\/product\/kit\): A kit/ );
	assert.match( txt, /## Blog/ );
	assert.doesNotMatch( llmsTxt( [ post ], { preview: true } ), /## Blog/ );
} );

test( 'RSS escapes titles and descriptions', () => {
	const xml = rssXml( [ post ] );
	assert.match( xml, /<title>A &lt;post&gt;<\/title>/ );
	assert.match( xml, /<description>About &amp; more<\/description>/ );
	assert.equal( xmlEscape( `"'` ), '&quot;&apos;' );
} );

test( 'a post is a BlogPosting with its author and dates', () => {
	const [ node ] = entryJsonLd( post )[ '@graph' ];
	assert.equal( node[ '@type' ], 'BlogPosting' );
	assert.deepEqual( node.author, { '@type': 'Person', name: 'Sam' } );
	assert.equal( node.datePublished, '2026-11-02T14:00:00Z' );
} );

test( 'a product gets Product with an offer, absolute images, and stock', () => {
	const graph = entryJsonLd( product )[ '@graph' ];
	const node = graph.find( ( n ) => n[ '@type' ] === 'Product' );
	assert.equal( node.offers.price, '10.00' );
	assert.equal( node.offers.availability, 'https://schema.org/OutOfStock' );
	assert.equal( node.image[ 0 ], `${ brand.url }/sample/p.svg` );
	const noPrice = entryJsonLd( { ...product, price: undefined } )[ '@graph' ].find( ( n ) => n[ '@type' ] === 'Product' );
	assert.equal( noPrice.offers, undefined );
} );
