'use client'

import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import WhatsAppFloat from '@/components/whatsapp/WhatsAppFloat'

// Wraps the whole app. Storefront pages get the marketing header/footer;
// the /admin section renders its own chrome (see app/admin/layout.jsx).
export default function AppShell({ children }) {
  const pathname = usePathname() || '/'
  const isAdmin = pathname.startsWith('/admin')

  if (isAdmin) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
      <WhatsAppFloat />
    </div>
  )
}
