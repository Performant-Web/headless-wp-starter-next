import { brand } from '../brand.config.ts';

/** "November 2, 2026" in the site's language. Empty for no date. */
export function formatDate( iso: string ): string {
	if ( ! iso ) {
		return '';
	}
	return new Date( iso ).toLocaleDateString( brand.language, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' } );
}
