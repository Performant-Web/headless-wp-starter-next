// OpenNext for Cloudflare Workers. `npm run preview` builds the site for
// Workers and serves it locally in workerd, so you test what production runs.
//
// Pages are built ahead of time from WordPress. The static-assets cache serves
// them from the Worker's own assets; without it, the Worker would try to
// render each page per request. Previews (/preview/*) render per request.
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

export default defineCloudflareConfig( {
	incrementalCache: staticAssetsIncrementalCache,
	enableCacheInterception: true,
} );
