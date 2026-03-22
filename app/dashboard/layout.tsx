import { Suspense } from 'react'
import DashboardNav from '@/components/layout/DashboardNav'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <DashboardNav />
      <main className="dash-main" style={{
        flex: 1, padding: '2.5rem',
        overflowY: 'auto', marginLeft: '240px',
      }}>
        {children}
      </main>
    </div>
  )
}
