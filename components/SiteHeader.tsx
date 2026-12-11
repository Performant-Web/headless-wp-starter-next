import Link from 'next/link';

import { brand } from '@/brand.config';
import { isExternal, navLinks } from '@/lib/links';

export function SiteHeader() {
	return (
		<header className="site-header">
			<div className="container header-row">
				<Link href="/" className="brand" aria-label={ `${ brand.name }, home` }>
					{ /* eslint-disable-next-line @next/next/no-img-element -- an SVG logo, sized by the brand config */ }
					<img src={ brand.logo.src } width={ brand.logo.width } height={ brand.logo.height } alt={ brand.logo.alt } />
				</Link>
				<nav aria-label="Main">
					<ul className="nav">
						{ navLinks().map( ( l ) => (
							<li key={ l.href }>
								{ isExternal( l.href ) ? <a href={ l.href }>{ l.label }</a> : <Link href={ l.href }>{ l.label }</Link> }
							</li>
						) ) }
					</ul>
				</nav>
			</div>
		</header>
	);
}
