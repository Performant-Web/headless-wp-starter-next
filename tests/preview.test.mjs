// lib/preview.ts: preview links are checked before draft mode turns on.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { previewTarget, secretMatches } from '../lib/preview.ts';

const SECRET = 'a'.repeat( 32 );

test( 'the secret must match, and must be long enough to count', () => {
	assert.equal( secretMatches( SECRET, SECRET ), true );
	assert.equal( secretMatches( 'b'.repeat( 32 ), SECRET ), false );
	assert.equal( secretMatches( SECRET.slice( 1 ), SECRET ), false );
	assert.equal( secretMatches( null, SECRET ), false );
	assert.equal( secretMatches( 'short', 'short' ), false, 'a short PREVIEW_SECRET turns previews off' );
	assert.equal( secretMatches( 'x', undefined ), false );
} );

test( 'only a page or post with a numeric id', () => {
	assert.deepEqual( previewTarget( 'post', '13' ), { kind: 'post', id: 13 } );
	assert.equal( previewTarget( 'product', '13' ), null );
	assert.equal( previewTarget( 'post', '13x' ), null );
	assert.equal( previewTarget( 'post', '../etc' ), null );
	assert.equal( previewTarget( null, '1' ), null );
} );
