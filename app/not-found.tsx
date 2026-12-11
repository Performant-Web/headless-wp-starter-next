import Link from 'next/link';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
	return (
		<div className="container narrow page-head">
			<h1>Page not found</h1>
			<p className="lead">That page doesn&apos;t exist, or it has moved.</p>
			<p>
				<Link className="button" href="/">
					Go to the home page
				</Link>
			</p>
		</div>
	);
}
