import type { ReactNode } from 'react'
import Link from 'next/link'
import { Toaster } from '../../components/ui/sonner'
import '../../styles/shadcn.css'
import '../../styles/Admin.css'
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="admin-shell"><header><Link href="/">Drink N Think</Link><span>Event administration</span></header><main>{children}</main><Toaster /></div>
}
