// lib/env.ts and lib/links.ts.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isPreviewBuild } from '../lib/env.ts';
import { isExternal, resolveHref } from '../lib/links.ts';

test( 'branches other than production are preview builds', () => {
	assert.equal( isPreviewBuild( {} ), false );
	assert.equal( isPreviewBuild( { WORKERS_CI_BRANCH: 'main' } ), false );
	assert.equal( isPreviewBuild( { WORKERS_CI_BRANCH: 'new-page' } ), true );
	assert.equal( isPreviewBuild( { WORKERS_CI_BRANCH: 'live', PRODUCTION_BRANCH: 'live' } ), false );
	assert.equal( isPreviewBuild( { SITE_ENV: 'preview' } ), true );
	assert.equal( isPreviewBuild( { SITE_ENV: 'production', WORKERS_CI_BRANCH: 'x' } ), false );
} );

test( '"wp:" links go to WordPress', () => {
	assert.equal( resolveHref( 'wp:/cart/', 'https://cms.example.com/' ), 'https://cms.example.com/cart/' );
	assert.equal( resolveHref( 'wp:my-account/', 'https://cms.example.com' ), 'https://cms.example.com/my-account/' );
	assert.equal( resolveHref( '/about', 'https://cms.example.com' ), '/about' );
	assert.equal( isExternal( 'https://cms.example.com/cart/' ), true );
	assert.equal( isExternal( '/about' ), false );
} );
