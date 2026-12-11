// The site's content, read from WordPress once per build: pages, posts and
// (when WooCommerce is active) products, each at the path its WordPress
// permalink gives it. Pages, the sitemap, feeds and share images all read
// from here, so they always agree.
import { brand } from '../../brand.config.ts';
import { wordpressUrl, wpGet, wpGetAll, WpError, type WpEnv } from './client.ts';
import { staysOnWordPress } from './html.ts';
import { mapPage, mapPost, mapProduct, type RawEntry, type RawProduct } from './map.ts';
import type { Entry, SiteInfo, WpPage, WpPost, WpProduct } from './types.ts';

/** A WordPress page with this slug is the home page, if none is set as the front page. */
export const HOME_SLUG = 'home';

const EMBED = 'wp:featuredmedia,author,wp:term';

type RawIndex = { name?: string; description?: string; home?: string; url?: string; namespaces?: string[] };

const cache = new Map<string, Promise<unknown>>();
/** Each read happens once per build, however many pages ask for it. */
function once<T>( key: string, load: () => Promise<T> ): Promise<T> {
	if ( ! cache.has( key ) ) {
		cache.set( key, load() );
	}
	return cache.get( key ) as Promise<T>;
}

export function siteInfo( env: WpEnv = process.env ): Promise<SiteInfo> {
	return once( 'site', async () => {
		const { data } = await wpGet<RawIndex>( '', { env } );
		return {
			name: data.name ?? '',
			description: data.description ?? '',
			url: ( data.home ?? data.url ?? wordpressUrl( env ) ).replace( /\/+$/, '' ),
			hasWooCommerce: ( data.namespaces ?? [] ).includes( 'wc/store/v1' ),
		};
	} );
}

async function context( env: WpEnv ) {
	return { wordpressUrl: ( await siteInfo( env ) ).url };
}

export function pages( env: WpEnv = process.env ): Promise<WpPage[]> {
	return once( 'pages', async () => {
		const ctx = await context( env );
		const raw = await wpGetAll<RawEntry>( 'wp/v2/pages', { query: { _embed: EMBED, orderby: 'menu_order', order: 'asc' }, env } );
		// Password-protected pages can't be served from a static build: left out.
		return raw.filter( ( p ) => p.status === 'publish' && ! p.content.protected ).map( ( p ) => mapPage( p, ctx ) );
	} );
}

export function posts( env: WpEnv = process.env ): Promise<WpPost[]> {
	return once( 'posts', async () => {
		const ctx = await context( env );
		const raw = await wpGetAll<RawEntry>( 'wp/v2/posts', { query: { _embed: EMBED, orderby: 'date', order: 'desc' }, env } );
		return raw
			.filter( ( p ) => p.status === 'publish' && ! p.content.protected )
			.map( ( p ) => mapPost( p, ctx ) )
			.sort( ( a, b ) => b.published.localeCompare( a.published ) );
	} );
}

export function products( env: WpEnv = process.env ): Promise<WpProduct[]> {
	return once( 'products', async () => {
		const info = await siteInfo( env );
		if ( ! info.hasWooCommerce ) {
			return [];
		}
		const raw = await wpGetAll<RawProduct>( 'wc/store/v1/products', { env } );
		return raw.map( ( p ) => mapProduct( p, { wordpressUrl: info.url } ) );
	} );
}

/** The home page's content: the page WordPress serves at "/", or the page with slug "home". */
export async function homePage( env: WpEnv = process.env ): Promise<WpPage | undefined> {
	const all = await pages( env );
	return all.find( ( p ) => p.path === '/' ) ?? all.find( ( p ) => p.slug === HOME_SLUG );
}

/** Paths this site serves itself (listings, home): a WordPress entry there gives only its title and intro. */
export function reservedPaths(): Set<string> {
	return new Set( [ '/', brand.paths.blog, brand.paths.products ] );
}

/**
 * Every page, post and product with its own URL here. Two entries at one
 * path stop the build with both named, so nothing is silently hidden.
 */
export async function entries( env: WpEnv = process.env ): Promise<Entry[]> {
	return once( 'entries', async () => {
		const home = await homePage( env );
		const reserved = reservedPaths();
		// WooCommerce's cart, checkout and account pages stay on WordPress, so
		// they get no page here (next.config.ts sends visitors there).
		const all: Entry[] = [ ...( await pages( env ) ), ...( await posts( env ) ), ...( await products( env ) ) ].filter(
			( e ) => e !== home && ! reserved.has( e.path ) && ! staysOnWordPress( `${ e.path }/` )
		);
		const seen = new Map<string, Entry>();
		for ( const e of all ) {
			const other = seen.get( e.path );
			if ( other ) {
				throw new WpError( `Two items share the path ${ e.path }: ${ other.kind } ${ other.id } and ${ e.kind } ${ e.id }. Change one slug in WordPress.` );
			}
			seen.set( e.path, e );
		}
		return all;
	} );
}

/** The entry at a path, if any. */
export async function entryAt( path: string, env: WpEnv = process.env ): Promise<Entry | undefined> {
	return ( await entries( env ) ).find( ( e ) => e.path === path );
}

/** A WordPress page at a listing's path ("/blog"), whose title and intro head the list. */
export async function listingIntro( path: string, env: WpEnv = process.env ): Promise<WpPage | undefined> {
	return ( await pages( env ) ).find( ( p ) => p.path === path );
}

type RawAutosave = { title?: { rendered: string }; content?: { rendered: string }; excerpt?: { rendered: string }; modified_gmt?: string };

export type Preview = { entry: WpPage | WpPost; note?: string };

/**
 * A page or post as an editor sees it, drafts and unsaved changes included,
 * for a preview (app/preview). Reads with the preview user's login; never cached.
 *
 * Unsaved edits to a published item need the previewer to be allowed to edit
 * published content (HEADLESS_PREVIEW_PUBLISHED in wordpress/headless-bridge.php).
 * Without it, the published version is shown, with a note saying so.
 */
export async function previewEntry( kind: 'page' | 'post', id: number, env: WpEnv = process.env ): Promise<Preview> {
	const route = kind === 'page' ? 'wp/v2/pages' : 'wp/v2/posts';
	const ctx = { wordpressUrl: wordpressUrl( env ) };
	const map = ( raw: RawEntry ) => ( kind === 'page' ? mapPage( raw, ctx ) : mapPost( raw, ctx ) );
	if ( env.WP_FIXTURES ) {
		// Demo mode: the published item stands in for its draft.
		const list = kind === 'page' ? await pages( env ) : await posts( env );
		const found = list.find( ( e ) => e.id === id );
		if ( ! found ) {
			throw new WpError( `No ${ kind } ${ id }`, 404 );
		}
		return { entry: found };
	}
	let raw: RawEntry;
	try {
		raw = ( await wpGet<RawEntry>( `${ route }/${ id }`, { query: { _embed: EMBED, context: 'edit' }, auth: true, env } ) ).data;
	} catch ( e ) {
		if ( ( e as WpError ).status !== 403 ) {
			throw e;
		}
		// Published, and the previewer may not edit published content: show what's live.
		const live = await wpGet<RawEntry>( `${ route }/${ id }`, { query: { _embed: EMBED }, env } );
		return { entry: map( live.data ), note: 'Showing the published version. Unsaved changes to published pages need HEADLESS_PREVIEW_PUBLISHED (docs/WORDPRESS.md).' };
	}
	// The newest autosave holds changes not yet saved to a published item.
	const { data: autosaves } = await wpGet<RawAutosave[]>( `${ route }/${ id }/autosaves`, { auth: true, env } ).catch( () => ( { data: [] as RawAutosave[] } ) );
	const latest = autosaves[ 0 ];
	if ( latest?.modified_gmt && latest.modified_gmt > raw.modified_gmt ) {
		raw.title = { rendered: latest.title?.rendered ?? raw.title.rendered };
		raw.content = { rendered: latest.content?.rendered ?? raw.content.rendered };
		raw.excerpt = { rendered: latest.excerpt?.rendered ?? raw.excerpt.rendered };
	}
	return { entry: map( raw ) };
}
