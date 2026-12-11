// Every WordPress page, post and product, at the path its permalink gives it
// ("/about", "/blog/hello-world", "/product/starter-kit"), plus the blog and
// product listings. All built ahead of time: an unknown path is a 404, and
// publishing in WordPress starts a rebuild (docs/WORDPRESS.md).
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { brand } from '@/brand.config';
import { Cards } from '@/components/Cards';
import { EntryView } from '@/components/EntryView';
import { JsonLd } from '@/components/JsonLd';
import { Prose } from '@/components/Prose';
import { LISTING_TITLES, listingAt, postCard, productCard, type ListingKind } from '@/lib/listings';
import { entryJsonLd, listingJsonLd, metaDescription, ogImageFor, ogKey, pageTitle } from '@/lib/seo';
import { entries, entryAt, listingIntro, posts, products } from '@/lib/wp/content';

export const dynamicParams = false;

type Params = { slug: string[] };

const toPath = ( slug: string[] ) => `/${ slug.map( decodeURIComponent ).join( '/' ) }`;
const toSlug = ( path: string ) => path.split( '/' ).filter( Boolean );

export async function generateStaticParams(): Promise<Params[]> {
	const hasProducts = ( await products() ).length > 0;
	const listings = [ brand.paths.blog, ...( hasProducts ? [ brand.paths.products ] : [] ) ];
	return [ ...listings, ...( await entries() ).map( ( e ) => e.path ) ].map( ( p ) => ( { slug: toSlug( p ) } ) );
}

async function listingMeta( kind: ListingKind, path: string ) {
	const intro = await listingIntro( path );
	return { title: intro?.title || LISTING_TITLES[ kind ], intro };
}

export async function generateMetadata( { params }: { params: Promise<Params> } ): Promise<Metadata> {
	const path = toPath( ( await params ).slug );
	const kind = listingAt( path, ( await products() ).length > 0 );
	if ( kind ) {
		const { title, intro } = await listingMeta( kind, path );
		const image = ogImageFor( `list-${ kind }`, title );
		return {
			title: pageTitle( title ),
			description: metaDescription( intro ),
			alternates: { canonical: path, ...( kind === 'blog' ? { types: { 'application/rss+xml': '/feed.xml' } } : {} ) },
			openGraph: { type: 'website', url: path, title: pageTitle( title ), description: metaDescription( intro ), images: [ image ] },
			twitter: { card: 'summary_large_image', images: [ image ] },
		};
	}
	const entry = await entryAt( path );
	if ( ! entry ) {
		return {};
	}
	const title = pageTitle( entry.title );
	const image = entry.image?.src ? { url: entry.image.src, alt: entry.image.alt } : ogImageFor( ogKey( entry ), entry.title );
	const ogType = entry.kind === 'post' ? 'article' : 'website';
	return {
		title,
		description: metaDescription( entry ),
		alternates: { canonical: entry.path },
		openGraph: {
			type: ogType,
			url: entry.path,
			title,
			description: metaDescription( entry ),
			images: [ ogImageFor( ogKey( entry ), entry.title ), ...( entry.image?.src ? [ image ] : [] ) ],
			...( entry.kind === 'post' && entry.published ? { publishedTime: entry.published, modifiedTime: entry.modified } : {} ),
		},
		twitter: { card: 'summary_large_image', images: [ ogImageFor( ogKey( entry ), entry.title ) ] },
	};
}

export default async function Page( { params }: { params: Promise<Params> } ) {
	const path = toPath( ( await params ).slug );
	const kind = listingAt( path, ( await products() ).length > 0 );
	if ( kind ) {
		return <Listing kind={ kind } path={ path } />;
	}
	const entry = await entryAt( path );
	if ( ! entry ) {
		notFound();
	}
	return (
		<>
			<JsonLd data={ entryJsonLd( entry ) } />
			<EntryView entry={ entry } />
		</>
	);
}

async function Listing( { kind, path }: { kind: ListingKind; path: string } ) {
	const { title, intro } = await listingMeta( kind, path );
	const cards = kind === 'blog' ? ( await posts() ).map( postCard ) : ( await products() ).map( productCard );
	return (
		<div className="container">
			<JsonLd data={ listingJsonLd( path, title ) } />
			<header className="page-head">
				<h1>{ title }</h1>
				{ intro?.html && <Prose html={ intro.html } /> }
			</header>
			{ cards.length ? <Cards items={ cards } /> : <p className="muted">Nothing here yet.</p> }
		</div>
	);
}
