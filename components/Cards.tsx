import Link from 'next/link';

import type { Image } from '@/lib/wp/types';

export type Card = { href: string; title: string; text?: string; eyebrow?: string; image?: Image; meta?: string };

/** A grid of linked cards: posts, products, child pages. */
export function Cards( { items, level = 'h2' }: { items: Card[]; level?: 'h2' | 'h3' } ) {
	const Heading = level;
	return (
		<ul className="cards">
			{ items.map( ( c ) => (
				<li key={ c.href } className="card">
					{ c.image && (
						// eslint-disable-next-line @next/next/no-img-element -- WordPress/Cloudinary images, already sized at the source
						<img className="card-image" src={ c.image.src } alt={ c.image.alt } width={ c.image.width } height={ c.image.height } loading="lazy" decoding="async" />
					) }
					<div className="card-body">
						{ c.eyebrow && <p className="eyebrow">{ c.eyebrow }</p> }
						<Heading className="card-title">
							<Link href={ c.href }>{ c.title }</Link>
						</Heading>
						{ c.text && <p>{ c.text }</p> }
						{ c.meta && <p className="muted small">{ c.meta }</p> }
					</div>
				</li>
			) ) }
		</ul>
	);
}
