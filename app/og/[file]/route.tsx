// Share images at /og/<key>.png, one per page, made at build time (never per
// request): "home", "list-blog", "list-products", and "<kind>-<id>" per entry.
import { notFound } from 'next/navigation';

import { brand } from '@/brand.config';
import { LISTING_TITLES } from '@/lib/listings';
import { ogImage } from '@/lib/og';
import { ogKey } from '@/lib/seo';
import { entries, listingIntro, products } from '@/lib/wp/content';

export const dynamic = 'force-static';
export const dynamicParams = false;

type Params = { file: string };

export async function generateStaticParams(): Promise<Params[]> {
	const lists = [ 'list-blog', ...( ( await products() ).length ? [ 'list-products' ] : [] ) ];
	return [ 'home', ...lists, ...( await entries() ).map( ogKey ) ].map( ( k ) => ( { file: `${ k }.png` } ) );
}

export async function GET( _req: Request, { params }: { params: Promise<Params> } ) {
	const key = ( await params ).file.replace( /\.png$/, '' );
	if ( key === 'home' ) {
		return ogImage( { title: brand.tagline, kind: 'home' } );
	}
	if ( key === 'list-blog' || key === 'list-products' ) {
		const kind = key === 'list-blog' ? 'blog' : 'products';
		const intro = await listingIntro( kind === 'blog' ? brand.paths.blog : brand.paths.products );
		return ogImage( { title: intro?.title || LISTING_TITLES[ kind ], kind: 'list' } );
	}
	const entry = ( await entries() ).find( ( e ) => ogKey( e ) === key );
	if ( ! entry ) {
		notFound();
	}
	return ogImage( { title: entry.title, kind: entry.kind } );
}
