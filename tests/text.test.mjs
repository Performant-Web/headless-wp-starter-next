// lib/wp/text.ts: titles and excerpts as WordPress sends them.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeEntities, excerptText, pathFromLink, plainText } from '../lib/wp/text.ts';

test( 'decodes the entities WordPress puts in titles', () => {
	assert.equal( decodeEntities( 'It&#8217;s &amp; &quot;fine&quot; &hellip; &#x2014; &nbsp;' ), 'It’s & "fine" … —  ' );
	assert.equal( decodeEntities( '&unknown; &#0; &#xZZ;' ), '&unknown; &#0; &#xZZ;' );
} );

test( 'plain text drops tags and collapses whitespace', () => {
	assert.equal( plainText( '<p>One\n<strong>two</strong></p>  <p>three</p>' ), 'One two three' );
} );

test( 'excerpts lose "[…]" and are cut at a word', () => {
	assert.equal( excerptText( '<p>Our first post. [&hellip;]</p>' ), 'Our first post.' );
	const long = excerptText( `<p>${ 'word '.repeat( 60 ) }</p>`, 50 );
	assert.ok( long.length <= 50 );
	assert.ok( long.endsWith( '…' ) );
	assert.ok( ! long.includes( 'wor…' ) );
} );

test( 'paths come from permalinks, without trailing slash or install folder', () => {
	assert.equal( pathFromLink( 'https://cms.example.com/' ), '/' );
	assert.equal( pathFromLink( 'https://cms.example.com/about/team/' ), '/about/team' );
	assert.equal( pathFromLink( 'https://example.com/wp/blog/hello/', '/wp/' ), '/blog/hello' );
	assert.equal( pathFromLink( 'https://example.com/wp/', '/wp' ), '/' );
	assert.equal( pathFromLink( 'https://example.com/wpx/a/', '/wp' ), '/wpx/a' );
} );
