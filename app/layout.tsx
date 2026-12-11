import type { Metadata, Viewport } from 'next';
import type { CSSProperties, ReactNode } from 'react';

import { brand } from '@/brand.config';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { preview } from '@/lib/env';

import { fontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
	metadataBase: new URL( brand.url ),
	title: { default: `${ brand.name }: ${ brand.tagline }`, template: `%s` },
	description: brand.summary,
	openGraph: { type: 'website', siteName: brand.name, locale: brand.language.replace( '-', '_' ) },
	twitter: { card: 'summary_large_image' },
	// Preview builds are never indexed; next.config.ts also sends X-Robots-Tag.
	...( preview ? { robots: { index: false, follow: false } } : {} ),
};

export const viewport: Viewport = { themeColor: brand.colors.paper };

/** brand.config.ts colours as CSS custom properties, so globals.css never hard-codes a brand. */
const brandVars = Object.fromEntries( Object.entries( brand.colors ).map( ( [ k, v ] ) => [ `--${ k.replace( /[A-Z]/g, ( c ) => `-${ c.toLowerCase() }` ) }`, v ] ) ) as CSSProperties;

export default function RootLayout( { children }: { children: ReactNode } ) {
	return (
		<html lang={ brand.language } className={ fontVariables } style={ brandVars }>
			<body>
				<a className="skip-link" href="#main">
					Skip to content
				</a>
				<SiteHeader />
				<main id="main">{ children }</main>
				<SiteFooter />
			</body>
		</html>
	);
}
