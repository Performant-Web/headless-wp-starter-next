// Draft previews: WordPress's Preview button opens /api/preview with a shared
// secret (wordpress/headless-bridge.php sets that link). A correct secret turns
// on Next's draft mode, a cookie for this browser only, and only then does
// /preview/<kind>/<id> read the draft from WordPress with the preview login.
import { timingSafeEqual } from 'node:crypto';

export type PreviewKind = 'page' | 'post';

/** Compares secrets in constant time. An unset or short PREVIEW_SECRET turns previews off. */
export function secretMatches( given: string | null, expected: string | undefined ): boolean {
	if ( ! given || ! expected || expected.length < 24 ) {
		return false;
	}
	const a = Buffer.from( given );
	const b = Buffer.from( expected );
	return a.length === b.length && timingSafeEqual( a, b );
}

/** The kind and id from the request, or null when they aren't a page or post id. */
export function previewTarget( kind: string | null, id: string | null ): { kind: PreviewKind; id: number } | null {
	if ( ( kind !== 'page' && kind !== 'post' ) || ! id || ! /^\d{1,10}$/.test( id ) ) {
		return null;
	}
	return { kind, id: Number( id ) };
}
