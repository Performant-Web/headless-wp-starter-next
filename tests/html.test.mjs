// lib/wp/html.ts: links in WordPress content point here, except what stays on WordPress.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { prepareHtml, rewriteUrl, staysOnWordPress } from '../lib/wp/html.ts';

const wp = { wordpressUrl: 'https://cms.example.com' };

test( 'links to WordPress pages become paths on this site', () => {
	assert.equal( rewriteUrl( 'https://cms.example.com/about/', wp ), '/about' );
	assert.equal( rewriteUrl( 'https://cms.example.com/blog/hello/?ref=x#top', wp ), '/blog/hello?ref=x#top' );
	assert.equal( rewriteUrl( 'https://cms.example.com/', wp ), '/' );
} );

test( 'uploads, admin, cart, checkout and accounts stay on WordPress', () => {
	for ( const url of [ 'https://cms.example.com/wp-content/uploads/a.jpg', 'https://cms.example.com/cart/', 'https://cms.example.com/checkout/', 'https://cms.example.com/my-account/orders/', 'https://cms.example.com/wp-admin/', 'https://cms.example.com/?add-to-cart=14' ] ) {
		assert.equal( rewriteUrl( url, wp ), url );
	}
} );

test( 'other sites and broken URLs are left alone', () => {
	assert.equal( rewriteUrl( 'https://youtube.com/watch?v=1', wp ), 'https://youtube.com/watch?v=1' );
	assert.equal( rewriteUrl( 'mailto:a@example.com', wp ), 'mailto:a@example.com' );
	assert.equal( rewriteUrl( '/relative', wp ), '/relative' );
} );

test( 'WordPress in a folder: only links inside it are rewritten', () => {
	const sub = { wordpressUrl: 'https://example.com/wp' };
	assert.equal( rewriteUrl( 'https://example.com/wp/about/', sub ), '/about' );
	assert.equal( rewriteUrl( 'https://example.com/other/', sub ), 'https://example.com/other/' );
} );

test( 'matching is by whole path segment', () => {
	assert.equal( staysOnWordPress( '/cart/' ), true );
	assert.equal( staysOnWordPress( '/cart' ), true );
	assert.equal( staysOnWordPress( '/cart?x=1' ), true );
	assert.equal( staysOnWordPress( '/cartography/' ), false );
	assert.equal( staysOnWordPress( '/my-account/orders/' ), true );
	assert.equal( staysOnWordPress( '/about/' ), false );
} );

test( 'prepareHtml rewrites hrefs in both quote styles and lazy-loads images', () => {
	const out = prepareHtml( `<a href="https://cms.example.com/about/">a</a><a href='https://cms.example.com/cart/'>c</a><img src="x.jpg"><img loading="eager" src="y.jpg">`, wp );
	assert.match( out, /href="\/about"/ );
	assert.match( out, /href='https:\/\/cms\.example\.com\/cart\/'/ );
	assert.match( out, /<img loading="lazy" decoding="async" src="x\.jpg">/ );
	assert.match( out, /<img loading="eager" src="y\.jpg">/ );
} );
