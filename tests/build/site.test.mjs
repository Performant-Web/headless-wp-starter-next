// Checks on the built demo site (after `npm run build:demo`), reading the
// prerendered files in .next: every page there, nothing that shouldn't be,
// and the SEO files right. Run with `npm run test:build`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const APP = new URL( '../../.next/server/app/', import.meta.url );
const file = ( p ) => new URL( p, APP );
const html = ( p ) => readFileSync( file( `${ p }.html` ), 'utf8' );
const body = ( p ) => readFileSync( file( `${ p }.body` ), 'utf8' );

test( 'the build exists', () => {
	assert.ok( existsSync( APP ), 'run `npm run build:demo` first' );
} );

test( 'every page, post, product and listing is prerendered at its WordPress path', () => {
	for ( const p of [ 'index', 'about', 'about/team', 'contact', 'blog', 'blog/hello-world', 'blog/estimating-guide', 'shop', 'product/starter-kit', 'product/pro-bundle' ] ) {
		assert.ok( existsSync( file( `${ p }.html` ) ), `${ p }.html` );
	}
} );

test( 'password-protected pages and the duplicate home page are not built', () => {
	assert.ok( ! existsSync( file( 'secret.html' ) ) );
	assert.ok( ! existsSync( file( 'home.html' ) ) );
} );

test( 'pages carry a canonical URL, a description, a share image and JSON-LD', () => {
	const post = html( 'blog/hello-world' );
	assert.match( post, /<link rel="canonical" href="https:\/\/example\.com\/blog\/hello-world"\/>/ );
	assert.match( post, /<meta name="description" content="Our first post, and what to expect from this blog\."\/>/ );
	assert.match( post, /<meta property="og:image" content="https:\/\/example\.com\/og\/post-101\.png"\/>/ );
	assert.match( post, /"@type":"BlogPosting"/ );
	assert.match( html( 'product/starter-kit' ), /"@type":"Product"/ );
} );

test( 'links inside content point at this site, the cart at WordPress', () => {
	const about = html( 'about' );
	assert.match( about, /href="\/blog\/hello-world"/ );
	assert.match( about, /href="https:\/\/wordpress\.example\.com\/my-account\/"/ );
	assert.match( html( 'product/starter-kit' ), /href="https:\/\/wordpress\.example\.com\/cart\/\?add-to-cart=201"/ );
} );

test( 'sitemap, robots, llms.txt and the feed', () => {
	const sitemap = body( 'sitemap.xml' );
	assert.match( sitemap, /<loc>https:\/\/example\.com\/product\/starter-kit<\/loc>/ );
	assert.doesNotMatch( sitemap, /secret|\/home</ );
	assert.match( body( 'robots.txt' ), /Sitemap: https:\/\/example\.com\/sitemap\.xml/ );
	assert.match( body( 'llms.txt' ), /## Products/ );
	assert.match( body( 'feed.xml' ), /<item>/ );
} );

test( 'a share image for every page', () => {
	for ( const k of [ 'home', 'list-blog', 'list-products', 'post-101', 'page-10', 'product-201' ] ) {
		assert.ok( existsSync( file( `og/${ k }.png.body` ) ), `og/${ k }.png` );
	}
} );
