import { AdminAuthProvider } from '@/components/admin/AdminAuthProvider'
import AdminShell from '@/components/admin/AdminShell'

export const metadata = {
  title: 'Admin',
  robots: { index: false, follow: false }
}

export default function AdminLayout({ children }) {
  return (
    <AdminAuthProvider>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  )
}
