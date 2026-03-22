import AdminNav from '@/components/layout/AdminNav'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{display:'flex', minHeight:'100vh', background:'var(--bg)'}}>
      <AdminNav />
      <main className="admin-main" style={{flex:1, padding:'2.5rem', overflowY:'auto', marginLeft:'240px'}}>
        {children}
      </main>
    </div>
  )
}
