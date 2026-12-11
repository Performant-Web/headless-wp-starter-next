// Fills OpenNext's static-assets cache: copies the prerendered pages from
// .open-next/cache into the Worker's assets, as `opennextjs-cloudflare deploy`,
// `upload` and `preview` do (populateCache). `opennextjs-cloudflare build`
// doesn't, and Workers Builds' preview command, `wrangler preview`, is plain
// wrangler, so wrangler.jsonc runs this as its build.command. Without it the
// Worker renders each page itself and calls WordPress on every request
// (open-next.config.ts). Safe to run twice: it only copies.
// Usage, after `npx opennextjs-cloudflare build`: node scripts/populate-static-cache.mjs
import { cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { CACHE_DIR } from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

const out = '.open-next';
const from = join( out, 'cache' );
const to = join( out, 'assets', CACHE_DIR );

if ( ! existsSync( from ) ) {
	console.error( `No OpenNext build in ${ from }: run \`npx opennextjs-cloudflare build\` first.` );
	process.exit( 1 );
}
cpSync( from, to, { recursive: true } );
console.log( `Static-assets cache filled: ${ from } -> ${ to }` );
