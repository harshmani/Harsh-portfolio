import type { Metadata, Viewport } from 'next'
import { ReactNode } from 'react'
import Providers from '@/components/Providers'
import InkEffects from '@/components/InkEffects'
import { DEFAULT_SITE_META } from '@/lib/defaults'
import { readThrough } from '@/lib/server/store'
import './globals.css'

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&family=Space+Grotesk:wght@500;700&display=swap'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#07090e' },
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  )

  let title = DEFAULT_SITE_META.siteTitle
  let description = DEFAULT_SITE_META.siteDescription
  try {
    const profile = readThrough('profile')
    title = profile?.siteMeta?.siteTitle || title
    description = profile?.siteMeta?.siteDescription || description
  } catch {
    // Use default metadata
  }

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    manifest: '/manifest.webmanifest',
    openGraph: {
      title,
      description,
      type: 'website',
      url: siteUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
      title: 'Harsh.dev',
    },
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      apple: '/apple-touch-icon.png',
    },
  }
}

const headInitScript = `
(function() {
  try {
    var override = localStorage.getItem('anime-portfolio-theme-override');
    var theme = override === 'night' || override === 'daybreak' ? override : (new Date().getHours() >= 19 || new Date().getHours() < 8 ? 'night' : 'daybreak');
    document.documentElement.setAttribute('data-theme', theme);
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '${GOOGLE_FONTS_HREF}';
    document.head.appendChild(l);
  } catch (e) {}
})();
`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: headInitScript }} />
        <noscript>
          <link href={GOOGLE_FONTS_HREF} rel="stylesheet" />
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <InkEffects>{children}</InkEffects>
        </Providers>
      </body>
    </html>
  )
}
