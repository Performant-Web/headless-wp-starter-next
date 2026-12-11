// /feed.xml: RSS for the blog. WordPress's old /feed address redirects here (next.config.ts).
import { rssXml } from '@/lib/seo';
import { posts } from '@/lib/wp/content';

export const dynamic = 'force-static';

export async function GET() {
	return new Response( rssXml( await posts() ), { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } } );
}
