import Link from 'next/link';

import { brand } from '@/brand.config';
import { footerColumns, isExternal } from '@/lib/links';

export function SiteFooter() {
	return (
		<footer className="site-footer">
			<div className="container footer-grid">
				<div>
					<p className="footer-name">{ brand.name }</p>
					<p className="muted">{ brand.tagline }</p>
				</div>
				{ footerColumns().map( ( col ) => (
					<nav key={ col.heading } aria-label={ col.heading }>
						<h2 className="footer-heading">{ col.heading }</h2>
						<ul>
							{ col.links.map( ( l ) => (
								<li key={ l.href }>{ isExternal( l.href ) ? <a href={ l.href }>{ l.label }</a> : <Link href={ l.href }>{ l.label }</Link> }</li>
							) ) }
						</ul>
					</nav>
				) ) }
			</div>
			<div className="container footer-base muted">
				© { new Date().getFullYear() } { brand.name }
			</div>
		</footer>
	);
}
