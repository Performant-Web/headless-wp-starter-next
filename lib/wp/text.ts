// Small text helpers for WordPress output: rendered titles come with HTML
// entities ("It&#8217;s"), excerpts come wrapped in <p> and end in "[&hellip;]".

const NAMED: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	hellip: '…',
	ndash: '–',
	mdash: '—',
	lsquo: '‘',
	rsquo: '’',
	ldquo: '“',
	rdquo: '”',
	copy: '©',
	reg: '®',
	trade: '™',
	deg: '°',
	times: '×',
};

/** Decodes the HTML entities WordPress puts in titles and excerpts. Unknown names are left as they are. */
export function decodeEntities( s: string ): string {
	return s.replace( /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, ( match, code: string ) => {
		if ( code[ 0 ] === '#' ) {
			const n = code[ 1 ] === 'x' || code[ 1 ] === 'X' ? parseInt( code.slice( 2 ), 16 ) : parseInt( code.slice( 1 ), 10 );
			return Number.isFinite( n ) && n > 0 && n <= 0x10ffff ? String.fromCodePoint( n ) : match;
		}
		return NAMED[ code.toLowerCase() ] ?? match;
	} );
}

/** HTML to one line of plain text: tags removed, entities decoded, whitespace collapsed. */
export function plainText( html: string ): string {
	return decodeEntities( html.replace( /<[^>]*>/g, ' ' ) )
		.replace( /\s+/g, ' ' )
		.trim();
}

/** An excerpt as plain text, without WordPress's "[…]" and at most `max` characters, cut at a word. */
export function excerptText( html: string, max = 160 ): string {
	const text = plainText( html ).replace( /\s*\[…\]\s*$/, '' ).replace( /\s*\[\.\.\.\]\s*$/, '' );
	if ( text.length <= max ) {
		return text;
	}
	const cut = text.slice( 0, max - 1 );
	const space = cut.lastIndexOf( ' ' );
	return `${ ( space > max * 0.6 ? cut.slice( 0, space ) : cut ).replace( /[\s,;:.–—-]+$/, '' ) }…`;
}

/**
 * A permalink's path on this site: "/about", "/2026/05/hello", and "/" for
 * the home page. `base` is the path WordPress is installed under, if any
 * ("/wp"), which this site doesn't repeat.
 */
export function pathFromLink( link: string, base = '/' ): string {
	let path: string;
	try {
		path = new URL( link ).pathname;
	} catch {
		path = link.split( '?' )[ 0 ];
	}
	path = path.replace( /\/+$/, '' );
	const prefix = base.replace( /\/+$/, '' );
	if ( prefix && ( path === prefix || path.startsWith( `${ prefix }/` ) ) ) {
		path = path.slice( prefix.length );
	}
	return path || '/';
}
