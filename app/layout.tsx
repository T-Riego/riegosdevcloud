import type { Metadata, Viewport } from 'next'
import './globals.css'
import { LocaleProvider } from '@/context/LocaleContext'
import { defaultOgImage, siteAuthors, siteDescription, siteName, siteTitle, siteUrl } from '@/lib/seo'
import { ClarityAnalytics } from '@/components/analytics/ClarityAnalytics'
import { THEME_BOOTSTRAP } from '@/lib/theme'

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  keywords: ['automação com IA', 'agentes WhatsApp', 'desenvolvimento full stack', 'n8n', 'engenharia de IA', 'Riegos Dev'],
  authors: siteAuthors,
  creator: siteName,
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName,
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    images: [defaultOgImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: [defaultOgImage.url],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      'pt-BR': siteUrl,
    },
  },
  verification: {
    other: {
      'facebook-domain-verification': '1txp2ekkyl8396fc8vuv6gp1aqu76a',
    },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f6f4ef',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/Outfit-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="font-sans antialiased">
        <ClarityAnalytics />
        <LocaleProvider>
          {children}
        </LocaleProvider>
      </body>
    </html>
  )
}
