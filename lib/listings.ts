// The listing pages (blog, products) and the cards they show. Their paths
// come from brand.config.ts; a WordPress page at the same path gives the
// listing its title and intro.
import { brand } from '../brand.config.ts';
import { formatDate } from './format.ts';
import type { WpPost, WpProduct } from './wp/types.ts';

export type ListingKind = 'blog' | 'products';

export function listingAt( path: string, hasProducts: boolean ): ListingKind | undefined {
	if ( path === brand.paths.blog ) {
		return 'blog';
	}
	if ( path === brand.paths.products && hasProducts ) {
		return 'products';
	}
	return undefined;
}

export const LISTING_TITLES: Record<ListingKind, string> = { blog: 'Blog', products: 'Shop' };

export function postCard( p: WpPost ) {
	return {
		href: p.path,
		title: p.title,
		text: p.excerpt,
		eyebrow: p.categories[ 0 ]?.name,
		image: p.image,
		meta: formatDate( p.published ),
	};
}

export function productCard( p: WpProduct ) {
	return {
		href: p.path,
		title: p.title,
		text: p.excerpt,
		eyebrow: p.categories[ 0 ]?.name,
		image: p.image,
		meta: [ p.price?.display, p.inStock ? '' : 'Out of stock' ].filter( Boolean ).join( ' · ' ),
	};
}
