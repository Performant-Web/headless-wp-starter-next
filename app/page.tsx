// Home: the brand's line, the WordPress home page's content (the page set as
// the front page, or the page with slug "home"), then the newest posts and
// the products. Rearrange freely: this is the page most sites customise first.
import Link from 'next/link';

import { brand } from '@/brand.config';
import { Cards } from '@/components/Cards';
import { JsonLd } from '@/components/JsonLd';
import { Prose } from '@/components/Prose';
import { postCard, productCard } from '@/lib/listings';
import { homeJsonLd, ogImageFor } from '@/lib/seo';
import { homePage, posts, products } from '@/lib/wp/content';

export const metadata = {
	alternates: { canonical: '/', types: { 'application/rss+xml': '/feed.xml' } },
	openGraph: { url: '/', images: [ ogImageFor( 'home', brand.tagline ) ] },
	twitter: { card: 'summary_large_image', images: [ ogImageFor( 'home', brand.tagline ) ] },
};

export default async function Home() {
	const [ home, latest, items ] = await Promise.all( [ homePage(), posts(), products() ] );
	return (
		<>
			<JsonLd data={ homeJsonLd() } />
			<section className="hero">
				<div className="container">
					<h1>{ brand.tagline }</h1>
					<p className="lead">{ brand.summary }</p>
					{ items.length > 0 && (
						<Link className="button" href={ brand.paths.products }>
							See the products
						</Link>
					) }
				</div>
			</section>
			{ home?.html && (
				<section className="container narrow section">
					<Prose html={ home.html } />
				</section>
			) }
			{ items.length > 0 && (
				<section className="container section" aria-labelledby="products-heading">
					<h2 id="products-heading">Products</h2>
					<Cards level="h3" items={ items.slice( 0, 6 ).map( productCard ) } />
				</section>
			) }
			{ latest.length > 0 && (
				<section className="container section" aria-labelledby="posts-heading">
					<h2 id="posts-heading">From the blog</h2>
					<Cards level="h3" items={ latest.slice( 0, 3 ).map( postCard ) } />
					<p>
						<Link href={ brand.paths.blog }>All posts</Link>
					</p>
				</section>
			) }
		</>
	);
}
