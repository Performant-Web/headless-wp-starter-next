// WordPress's rendered HTML, made ready for this site. Links to WordPress
// pages become links to the same page here; links to what stays on WordPress
// (files, the cart, checkout, accounts, wp-admin) keep pointing there.
//
// The HTML itself is trusted: it comes from the site's own editors, and
// WordPress already filters what users without `unfiltered_html` can save.
// React never runs <script> tags inserted this way.

/** Paths that stay on WordPress: uploads, the API, admin, and WooCommerce's account and checkout pages. */
export const STAYS_ON_WORDPRESS = [ '/wp-content/', '/wp-includes/', '/wp-admin', '/wp-login.php', '/wp-json', '/cart', '/checkout', '/my-account', '/?add-to-cart=' ];

export type RewriteOptions = {
	/** The WordPress address, e.g. "https://cms.example.com" or "https://example.com/wp". */
	wordpressUrl: string;
	/** Extra path prefixes to leave on WordPress. */
	keep?: string[];
};

/**
 * Whether a path (relative to the WordPress install) is served by WordPress,
 * not this site. Whole segments only: "/cart" matches "/cart/" and
 * "/cart?x", never "/cartography". Entries ending in "/" or holding "?" are prefixes.
 */
export function staysOnWordPress( pathAndQuery: string, keep: string[] = [] ): boolean {
	return [ ...STAYS_ON_WORDPRESS, ...keep ].some( ( p ) =>
		p.endsWith( '/' ) || p.includes( '?' )
			? pathAndQuery.startsWith( p )
			: pathAndQuery === p || pathAndQuery.startsWith( `${ p }/` ) || pathAndQuery.startsWith( `${ p }?` )
	);
}

/** One URL from WordPress content, as it should appear on this site. Anything not on WordPress is unchanged. */
export function rewriteUrl( url: string, { wordpressUrl, keep = [] }: RewriteOptions ): string {
	let target: URL;
	let wp: URL;
	try {
		target = new URL( url );
		wp = new URL( wordpressUrl );
	} catch {
		return url;
	}
	const base = wp.pathname.replace( /\/+$/, '' );
	if ( target.host !== wp.host || ( base && target.pathname !== base && ! target.pathname.startsWith( `${ base }/` ) ) ) {
		return url;
	}
	const path = target.pathname.slice( base.length ) || '/';
	if ( staysOnWordPress( path + target.search, keep ) ) {
		return url;
	}
	const clean = path.length > 1 ? path.replace( /\/+$/, '' ) : path;
	return clean + target.search + target.hash;
}

/** Rewrites href attributes and lazy-loads images that don't say otherwise. */
export function prepareHtml( html: string, options: RewriteOptions ): string {
	return html
		.replace( /(\shref=)(["'])(.*?)\2/gi, ( _m, attr: string, quote: string, url: string ) => `${ attr }${ quote }${ rewriteUrl( url, options ) }${ quote }` )
		.replace( /<img\b(?![^>]*\sloading=)/gi, '<img loading="lazy" decoding="async"' );
}
