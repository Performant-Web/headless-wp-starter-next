// lib/wp/map.ts: REST API responses (saved in tests/fixtures/wp) → the site's types.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { cartUrl, formatAmount, isoDate, mapPage, mapPost, mapPrice, mapProduct } from '../lib/wp/map.ts';

const fixture = ( f ) => JSON.parse( readFileSync( new URL( `fixtures/wp/${ f }`, import.meta.url ), 'utf8' ) );
const ctx = { wordpressUrl: 'https://wordpress.example.com' };

test( 'a post: decoded title, plain excerpt, ISO dates, terms, author, image', () => {
	const post = mapPost( fixture( 'wp/v2/posts.json' )[ 0 ], ctx );
	assert.equal( post.kind, 'post' );
	assert.equal( post.path, '/blog/hello-world' );
	assert.equal( post.title, 'Hello world: why we’re writing' );
	assert.equal( post.excerpt, 'Our first post, and what to expect from this blog.' );
	assert.equal( post.published, '2026-11-02T14:00:00Z' );
	assert.equal( post.author, 'Sam' );
	assert.deepEqual( post.categories.map( ( c ) => c.name ), [ 'Guides' ] );
	assert.deepEqual( post.tags.map( ( t ) => t.name ), [ 'Cost & time' ] );
	assert.equal( post.image?.alt, 'A sample photo' );
} );

test( 'a page: links inside are rewritten, parent kept', () => {
	const pages = fixture( 'wp/v2/pages.json' );
	const about = mapPage( pages.find( ( p ) => p.slug === 'about' ), ctx );
	assert.match( about.html, /href="\/blog\/hello-world"/ );
	assert.match( about.html, /href="https:\/\/wordpress\.example\.com\/my-account\/"/ );
	assert.equal( mapPage( pages.find( ( p ) => p.slug === 'team' ), ctx ).parentId, 10 );
} );

test( 'a password-protected page has no HTML', () => {
	const secret = mapPage( fixture( 'wp/v2/pages.json' ).find( ( p ) => p.slug === 'secret' ), ctx );
	assert.equal( secret.html, '' );
} );

test( 'prices from minor units, with the store’s separators', () => {
	assert.equal( formatAmount( 149900, 2 ), '1,499.00' );
	assert.equal( formatAmount( 149900, 2, ',', '.' ), '1.499,00' );
	assert.equal( formatAmount( 1500, 0 ), '1,500' );
	const sale = mapPrice( { price: '4450', regular_price: '4999', currency_code: 'CAD', currency_minor_unit: 2, currency_prefix: '$' }, true );
	assert.deepEqual( sale, { amount: 44.5, regular: 49.99, currency: 'CAD', onSale: true, display: '$44.50', regularDisplay: '$49.99' } );
	assert.equal( mapPrice( { price: '' } ), undefined );
	assert.equal( mapPrice( undefined ), undefined );
} );

test( 'a product: permalink path, price, stock, and a cart link that works', () => {
	const [ kit, bundle ] = fixture( 'wc/store/v1/products.json' ).map( ( p ) => mapProduct( p, ctx ) );
	assert.equal( kit.path, '/product/starter-kit' );
	assert.equal( kit.price?.display, '$129.99' );
	assert.equal( kit.inStock, true );
	// Not the Store API's own add_to_cart.url, which is relative to the API request.
	assert.equal( kit.addToCartUrl, 'https://wordpress.example.com/cart/?add-to-cart=201' );
	assert.equal( bundle.inStock, false );
	assert.match( kit.html, /href="\/about"/ );
} );

test( 'only simple, purchasable products get a cart link', () => {
	const base = fixture( 'wc/store/v1/products.json' )[ 0 ];
	assert.equal( mapProduct( { ...base, type: 'variable' }, ctx ).addToCartUrl, undefined );
	assert.equal( mapProduct( { ...base, is_purchasable: false }, ctx ).addToCartUrl, undefined );
	assert.equal( cartUrl( 'https://x.test/', 5 ), 'https://x.test/cart/?add-to-cart=5' );
} );

test( 'dates', () => {
	assert.equal( isoDate( '2026-11-02T14:00:00' ), '2026-11-02T14:00:00Z' );
	assert.equal( isoDate( undefined ), '' );
} );
