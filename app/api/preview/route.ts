import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

import { previewTarget, secretMatches } from '@/lib/preview';

export const dynamic = 'force-dynamic';

export async function GET( request: Request ) {
	const params = new URL( request.url ).searchParams;
	if ( ! secretMatches( params.get( 'secret' ), process.env.PREVIEW_SECRET ) ) {
		return new Response( 'Preview link not valid.', { status: 401 } );
	}
	const target = previewTarget( params.get( 'kind' ), params.get( 'id' ) );
	if ( ! target ) {
		return new Response( 'Preview link is missing what to show.', { status: 400 } );
	}
	( await draftMode() ).enable();
	redirect( `/preview/${ target.kind }/${ target.id }` );
}
