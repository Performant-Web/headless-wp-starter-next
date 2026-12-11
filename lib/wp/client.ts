// The only code that talks to WordPress: GET requests to its REST API, with
// pagination, a timeout and clear errors. Everything is read at build time,
// except draft previews (app/preview), which read with a login.
//
// Settings (environment variables, never in the code):
//   WP_URL            the WordPress address, e.g. https://cms.example.com
//   WP_USER           a WordPress user for previews (a Contributor is enough)
//   WP_APP_PASSWORD   that user's application password (Users → Profile)
//   WP_FIXTURES       a folder of saved API responses to use instead of a
//                     live site (demo mode, tests and CI)

export type WpEnv = Record<string, string | undefined> & {
	WP_URL?: string;
	WP_USER?: string;
	WP_APP_PASSWORD?: string;
	WP_FIXTURES?: string;
};

const TIMEOUT_MS = 20_000;
/** WordPress caps per_page at 100. */
const PER_PAGE = 100;
/** A guard against a runaway loop: 100 pages of 100 is 10,000 items. */
const MAX_PAGES = 100;

export class WpError extends Error {
	status?: number;
	constructor( message: string, status?: number ) {
		super( message );
		this.name = 'WpError';
		this.status = status;
	}
}

type Options = { query?: Record<string, string | number>; auth?: boolean; env?: WpEnv };

export function wordpressUrl( env: WpEnv = process.env ): string {
	if ( env.WP_FIXTURES ) {
		return 'https://wordpress.example.com';
	}
	if ( ! env.WP_URL ) {
		throw new WpError( 'WP_URL is not set. Set it to your WordPress address (see .env.example), or run `npm run dev:demo` to use the sample content.' );
	}
	return env.WP_URL.replace( /\/+$/, '' );
}

/** A fixture file for a route: "wp/v2/pages" → <dir>/wp/v2/pages.json; the API index → <dir>/index.json. */
export function fixtureFile( route: string ): string {
	return `${ route.replace( /^\/+|\/+$/g, '' ) || 'index' }.json`;
}

async function readFixture( dir: string, route: string ): Promise<unknown> {
	const { readFile } = await import( 'node:fs/promises' );
	const { join } = await import( 'node:path' );
	try {
		return JSON.parse( await readFile( join( dir, fixtureFile( route ) ), 'utf8' ) );
	} catch ( e ) {
		if ( ( e as NodeJS.ErrnoException ).code === 'ENOENT' ) {
			throw new WpError( `No fixture for ${ route } (${ fixtureFile( route ) })`, 404 );
		}
		throw e;
	}
}

function authHeader( env: WpEnv ): Record<string, string> {
	if ( ! env.WP_USER || ! env.WP_APP_PASSWORD ) {
		throw new WpError( 'Previews need WP_USER and WP_APP_PASSWORD (an application password; see docs/WORDPRESS.md).' );
	}
	const token = Buffer.from( `${ env.WP_USER }:${ env.WP_APP_PASSWORD.replace( /\s+/g, '' ) }` ).toString( 'base64' );
	return { Authorization: `Basic ${ token }` };
}

/** One GET to the REST API. Returns the JSON and the total page count WordPress reports. */
export async function wpGet<T>( route: string, { query = {}, auth = false, env = process.env }: Options = {} ): Promise<{ data: T; totalPages: number }> {
	if ( env.WP_FIXTURES ) {
		return { data: ( await readFixture( env.WP_FIXTURES, route ) ) as T, totalPages: 1 };
	}
	const url = new URL( `${ wordpressUrl( env ) }/wp-json/${ route.replace( /^\/+/, '' ) }` );
	for ( const [ k, v ] of Object.entries( query ) ) {
		url.searchParams.set( k, String( v ) );
	}
	let res: Response;
	try {
		res = await fetch( url, {
			headers: { Accept: 'application/json', ...( auth ? authHeader( env ) : {} ) },
			signal: AbortSignal.timeout( TIMEOUT_MS ),
			// Previews must never be cached; build-time reads are read once.
			cache: 'no-store',
		} );
	} catch ( e ) {
		throw new WpError( `WordPress didn't answer for ${ route }: ${ ( e as Error ).message }` );
	}
	if ( ! res.ok ) {
		// The route and status only: never the URL with credentials or the body.
		throw new WpError( `WordPress answered ${ res.status } for ${ route }`, res.status );
	}
	const totalPages = Number( res.headers.get( 'x-wp-totalpages' ) ?? 1 ) || 1;
	return { data: ( await res.json() ) as T, totalPages };
}

/** Every item of a collection route, following WordPress's pagination. */
export async function wpGetAll<T>( route: string, options: Options = {} ): Promise<T[]> {
	const items: T[] = [];
	for ( let page = 1; page <= MAX_PAGES; page++ ) {
		const { data, totalPages } = await wpGet<T[]>( route, { ...options, query: { per_page: PER_PAGE, ...options.query, page } } );
		items.push( ...data );
		if ( page >= totalPages || ( options.env ?? process.env ).WP_FIXTURES ) {
			return items;
		}
	}
	throw new WpError( `${ route } has more than ${ MAX_PAGES * PER_PAGE } items; raise MAX_PAGES in lib/wp/client.ts if that's expected.` );
}
