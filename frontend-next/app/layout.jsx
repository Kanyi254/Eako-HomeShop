import './globals.css'
import Providers from './providers'
import AppShell from '@/components/layout/AppShell'
import { BRAND } from '@/lib/constants'

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://eakohomes.co.ke'),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`
  },
  description: BRAND.longDescription,
  icons: {
    icon: [{ url: '/eako-icon.png', type: 'image/png', sizes: '512x512' }],
    apple: [{ url: '/eako-icon.png', sizes: '512x512' }],
    shortcut: '/eako-icon.png'
  },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.shortDescription,
    type: 'website',
    images: [{ url: '/eako-trimmed.png', width: 428, height: 269, alt: `${BRAND.name} logo` }]
  }
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  )
}
