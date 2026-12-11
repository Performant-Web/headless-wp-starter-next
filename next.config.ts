import type { NextConfig } from 'next';

import { isPreviewBuild } from './lib/env.ts';

/** Paths that live on WordPress: anyone who types them on this site is sent there. */
const ON_WORDPRESS = [ '/wp-admin', '/wp-login.php', '/cart', '/checkout', '/my-account' ];

const wordpress = ( process.env.WP_URL ?? '' ).replace( /\/+$/, '' );

const nextConfig: NextConfig = {
	poweredByHeader: false,
	reactStrictMode: true,
	// One canonical form per URL, without a trailing slash: "/about/" answers
	// a 301 to "/about" (the rule below), the classic permanent redirect.
	trailingSlash: false,
	skipTrailingSlashRedirect: true,
	async redirects() {
		return [
			{ source: '/:path+/', destination: '/:path+', statusCode: 301 },
			// WordPress's feed address, so existing subscribers keep their feed.
			{ source: '/feed', destination: '/feed.xml', statusCode: 301 },
			...( wordpress
				? ON_WORDPRESS.flatMap( ( p ) => [
					{ source: p, destination: `${ wordpress }${ p }`, permanent: false },
					{ source: `${ p }/:rest*`, destination: `${ wordpress }${ p }/:rest*`, permanent: false },
				] )
				: [] ),
		];
	},
	async headers() {
		const base = [
			{ key: 'X-Content-Type-Options', value: 'nosniff' },
			{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
			{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
		];
		// Preview builds are never indexed.
		const robots = isPreviewBuild( process.env ) ? [ { key: 'X-Robots-Tag', value: 'noindex' } ] : [];
		return [
			{ source: '/:path*', headers: [ ...base, ...robots ] },
			{ source: '/preview/:path*', headers: [ { key: 'X-Robots-Tag', value: 'noindex' }, { key: 'Cache-Control', value: 'private, no-store' } ] },
		];
	},
};

export default nextConfig;
