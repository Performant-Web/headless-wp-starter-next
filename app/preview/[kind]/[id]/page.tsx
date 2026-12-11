// A draft, as it will look once published. Only with draft mode on (set by
// /api/preview after the secret checks out); anyone else gets a 404.
import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';

import { EntryView } from '@/components/EntryView';
import { previewTarget } from '@/lib/preview';
import { previewEntry } from '@/lib/wp/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Preview', robots: { index: false, follow: false } };

export default async function Preview( { params }: { params: Promise<{ kind: string; id: string }> } ) {
	if ( ! ( await draftMode() ).isEnabled ) {
		notFound();
	}
	const { kind, id } = await params;
	const target = previewTarget( kind, id );
	if ( ! target ) {
		notFound();
	}
	const preview = await previewEntry( target.kind, target.id ).catch( () => undefined );
	if ( ! preview ) {
		notFound();
	}
	return (
		<>
			<div className="preview-bar" role="status">
				Preview: not published yet.{ ' ' }
				{ /* A plain link on purpose: <Link> prefetches, which would end preview mode by itself. */ }
				{ /* eslint-disable-next-line @next/next/no-html-link-for-pages */ }
				<a href="/api/exit-preview">Leave preview</a>
				{ preview.note && <p className="preview-note">{ preview.note }</p> }
			</div>
			<EntryView entry={ preview.entry } />
		</>
	);
}
