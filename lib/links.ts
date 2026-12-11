// Menu links from brand.config.ts. A link that starts with "wp:" goes to the
// WordPress site, for what stays there: "wp:/cart", "wp:/my-account".
import { brand, type NavLink } from '../brand.config.ts';

export function resolveHref( href: string, wordpressUrl = process.env.WP_URL ?? '' ): string {
	if ( ! href.startsWith( 'wp:' ) ) {
		return href;
	}
	const path = href.slice( 3 ) || '/';
	return wordpressUrl ? `${ wordpressUrl.replace( /\/+$/, '' ) }${ path.startsWith( '/' ) ? path : `/${ path }` }` : path;
}

/** Whether a link leaves this site (opens on WordPress or elsewhere). */
export function isExternal( href: string ): boolean {
	return /^https?:\/\//.test( href );
}

export function navLinks(): NavLink[] {
	return brand.nav.map( ( l ) => ( { ...l, href: resolveHref( l.href ) } ) );
}

export function footerColumns() {
	return brand.footer.map( ( c ) => ( { heading: c.heading, links: c.links.map( ( l ) => ( { ...l, href: resolveHref( l.href ) } ) ) } ) );
}
