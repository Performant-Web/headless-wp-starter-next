// /sitemap.xml: home, the listings and every entry. Preview builds: empty.
import type { MetadataRoute } from 'next';

import { brand } from '@/brand.config';
import { preview } from '@/lib/env';
import { sitemapEntries } from '@/lib/seo';
import { entries, products } from '@/lib/wp/content';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const listings = [ brand.paths.blog, ...( ( await products() ).length ? [ brand.paths.products ] : [] ) ];
	return sitemapEntries( await entries(), listings, { preview } );
}
