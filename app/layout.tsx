import type { Metadata, Viewport } from 'next';

import { site } from '@/lib/site';

import './globals.css';

const title = 'AudioBox: your PC’s sound, on every speaker';
const description =
  'AudioBox for Windows plays your PC’s sound on several speakers at once and lines them up, or gives each app a speaker of its own.';
const image = { url: '/og.png', width: 1200, height: 630, alt: 'The AudioBox logo with the words “Your PC’s sound, on every speaker.”' };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  icons: { icon: '/audiobox-icon.svg', apple: '/audiobox-icon.png' },
  openGraph: { title, description, type: 'website', images: [image] },
  twitter: { card: 'summary_large_image', title, description, images: [image.url] },
};
export const viewport: Viewport = { themeColor: '#0b0f0d', colorScheme: 'dark' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
