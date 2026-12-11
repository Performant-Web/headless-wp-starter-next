// Share images (Open Graph): 1200 × 630, one per page, made at build time.
// The brand's name, a label for the kind of page, the title in large type and
// a call to action, in the brand's colours and heading font. To change the
// look, edit this file; to change colours or the CTA words, brand.config.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { brand } from '../brand.config.ts';

export const OG_SIZE = { width: 1200, height: 630 };

const LABELS: Record<string, string> = { page: '', post: 'Blog', product: 'Product', list: '', home: '' };

/** Larger type for shorter titles, so every title fits in three lines. */
export function ogTitleSize( title: string ): number {
	if ( title.length <= 32 ) {
		return 84;
	}
	if ( title.length <= 60 ) {
		return 68;
	}
	return 54;
}

function font( file: string ) {
	return readFileSync( join( process.cwd(), 'assets', 'og', file ) );
}

export function ogImage( { title, kind }: { title: string; kind: string } ) {
	const c = brand.colors;
	const label = LABELS[ kind ] ?? '';
	const cta = brand.shareCta[ kind ] ?? brand.shareCta.page ?? 'Read more';
	return new ImageResponse(
		(
			<div style={ { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', background: c.paper, color: c.ink, fontFamily: 'Heading' } }>
				<div style={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between' } }>
					<div style={ { display: 'flex', alignItems: 'center', gap: 18 } }>
						<div style={ { width: 36, height: 36, borderRadius: 6, background: c.accent } } />
						<div style={ { fontSize: 36 } }>{ brand.name }</div>
					</div>
					{ label && <div style={ { fontFamily: 'Body', fontSize: 26, letterSpacing: '0.08em', color: c.muted, textTransform: 'uppercase' } }>{ label }</div> }
				</div>
				<div style={ { display: 'flex', fontSize: ogTitleSize( title ), lineHeight: 1.08, letterSpacing: '-0.02em', maxWidth: 1040 } }>{ title }</div>
				<div style={ { display: 'flex' } }>
					<div style={ { display: 'flex', padding: '18px 30px', borderRadius: 8, background: c.accent, color: c.accentText, fontSize: 30 } }>{ cta }</div>
				</div>
			</div>
		),
		{
			...OG_SIZE,
			fonts: [
				{ name: 'Heading', data: font( 'lato-latin-700-normal.woff' ), weight: 700, style: 'normal' },
				{ name: 'Body', data: font( 'open-sans-latin-400-normal.woff' ), weight: 400, style: 'normal' },
			],
		}
	);
}
