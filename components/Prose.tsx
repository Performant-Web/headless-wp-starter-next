// WordPress's rendered HTML (already prepared by lib/wp/html.ts). Block
// editor classes (wp-block-*) are styled in globals.css.
export function Prose( { html }: { html: string } ) {
	return <div className="prose" dangerouslySetInnerHTML={ { __html: html } } />;
}
