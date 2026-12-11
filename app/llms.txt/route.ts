// /llms.txt (llmstxt.org): the site's pages, for AI assistants.
import { preview } from '@/lib/env';
import { llmsTxt } from '@/lib/seo';
import { entries } from '@/lib/wp/content';

export const dynamic = 'force-static';

export async function GET() {
	return new Response( llmsTxt( await entries(), { preview } ), { headers: { 'content-type': 'text/plain; charset=utf-8' } } );
}
