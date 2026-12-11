// Which kind of build this is. Preview builds (every branch but the
// production one, on Cloudflare Workers Builds) are never indexed: noindex
// on every page, robots.txt says no, and the sitemap is empty.
//
// SITE_ENV=preview or SITE_ENV=production overrides the guess.

export function isPreviewBuild( env: Record<string, string | undefined> = process.env ): boolean {
	if ( env.SITE_ENV ) {
		return env.SITE_ENV === 'preview';
	}
	const branch = env.WORKERS_CI_BRANCH;
	return Boolean( branch ) && branch !== ( env.PRODUCTION_BRANCH || 'main' );
}

export const preview = isPreviewBuild();
