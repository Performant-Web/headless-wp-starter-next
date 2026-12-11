// /robots.txt: everyone may crawl production; preview builds, nobody.
import type { MetadataRoute } from 'next';

import { preview } from '@/lib/env';
import { robotsRules } from '@/lib/seo';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
	return robotsRules( { preview } );
}
