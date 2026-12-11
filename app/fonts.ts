// The two brand fonts, self-hosted from app/fonts/ (no request to Google from
// visitors, and builds never depend on Google being reachable). To change
// fonts: put the .woff2 files in app/fonts/ (Fontsource on npm has every
// Google Font) and point the `src` lists below at them. Share images use
// .woff copies in assets/og/, named in lib/og.tsx.
import localFont from 'next/font/local';

const heading = localFont( {
	src: [
		{ path: './fonts/lato-latin-400-normal.woff2', weight: '400', style: 'normal' },
		{ path: './fonts/lato-latin-700-normal.woff2', weight: '700', style: 'normal' },
	],
	variable: '--font-heading',
	display: 'swap',
} );

const body = localFont( {
	src: [
		{ path: './fonts/open-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
		{ path: './fonts/open-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
		{ path: './fonts/open-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
	],
	variable: '--font-body',
	display: 'swap',
} );

export const fontVariables = `${ heading.variable } ${ body.variable }`;
