import type { ReactNode } from 'react'
import { BottomNav } from '../components/BottomNav'
import { Header } from '../components/Header'

type MainLayoutProps = {
  title?: string
  cartCount?: number
  children: ReactNode
}

export function MainLayout({
  title = 'TRX App',
  cartCount = 0,
  children,
}: MainLayoutProps) {
  return (
    <div className="trx-app-shell">
      <Header title={title} cartCount={cartCount} />
      <main className="trx-layout-content">{children}</main>
      <BottomNav />
    </div>
  )
}
