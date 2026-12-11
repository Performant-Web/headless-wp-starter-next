// How each kind of WordPress entry looks. Change the layout here; the data
// comes from lib/wp and never needs touching for a design change.
import { brand } from '@/brand.config';
import { formatDate } from '@/lib/format';
import type { Entry, WpPage, WpPost, WpProduct } from '@/lib/wp/types';

import { Prose } from './Prose';

export function EntryView( { entry }: { entry: Entry } ) {
	if ( entry.kind === 'post' ) {
		return <PostView post={ entry } />;
	}
	if ( entry.kind === 'product' ) {
		return <ProductView product={ entry } />;
	}
	return <PageView page={ entry } />;
}

function Hero( { title, children }: { title: string; children?: React.ReactNode } ) {
	return (
		<header className="page-head">
			<h1>{ title }</h1>
			{ children }
		</header>
	);
}

function PageView( { page }: { page: WpPage } ) {
	return (
		<article className="container narrow">
			<Hero title={ page.title } />
			<Prose html={ page.html } />
		</article>
	);
}

function PostView( { post }: { post: WpPost } ) {
	const date = formatDate( post.published );
	return (
		<article className="container narrow">
			<Hero title={ post.title }>
				<p className="muted">
					{ date && <time dateTime={ post.published }>{ date }</time> }
					{ post.author && <> · { post.author }</> }
					{ post.categories[ 0 ] && <> · { post.categories[ 0 ].name }</> }
				</p>
			</Hero>
			{ post.image && (
				// eslint-disable-next-line @next/next/no-img-element -- WordPress/Cloudinary image, sized at the source
				<img className="feature-image" src={ post.image.src } alt={ post.image.alt } width={ post.image.width } height={ post.image.height } fetchPriority="high" />
			) }
			<Prose html={ post.html } />
		</article>
	);
}

function ProductView( { product }: { product: WpProduct } ) {
	return (
		<article className="container product">
			<div className="product-media">
				{ product.images.map( ( img, i ) => (
					// eslint-disable-next-line @next/next/no-img-element -- WooCommerce/Cloudinary images, sized at the source
					<img key={ img.src + i } src={ img.src } alt={ img.alt } loading={ i ? 'lazy' : 'eager' } />
				) ) }
			</div>
			<div className="product-info">
				{ product.categories[ 0 ] && <p className="eyebrow">{ product.categories[ 0 ].name }</p> }
				<h1>{ product.title }</h1>
				{ product.price && (
					<p className="price">
						{ product.price.onSale && <s className="muted">{ product.price.regularDisplay }</s> } { product.price.display }
					</p>
				) }
				<p className={ product.inStock ? 'stock in' : 'stock out' }>{ product.inStock ? 'In stock' : 'Out of stock' }</p>
				{ /* The cart and checkout stay on WordPress: WooCommerce handles payment and accounts. */ }
				{ product.addToCartUrl && product.inStock ? (
					<a className="button" href={ product.addToCartUrl } rel="nofollow">
						Add to cart
					</a>
				) : (
					<a className="button secondary" href={ brand.nav.find( ( l ) => /contact/i.test( l.label ) )?.href ?? '/contact' }>
						Ask about this product
					</a>
				) }
				{ product.sku && <p className="muted small">SKU: { product.sku }</p> }
				<Prose html={ product.html } />
			</div>
		</article>
	);
}

