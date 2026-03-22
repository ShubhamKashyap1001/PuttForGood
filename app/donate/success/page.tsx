import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'

export default function DonateSuccess() {
  return (
    <>
      <Navbar />
      <div style={{ minHeight:'100vh', background:'var(--bg)', paddingTop:'64px', display:'flex', alignItems:'center', justifyContent:'center', padding:'64px 1.5rem 2rem' }}>
        <div style={{ textAlign:'center', maxWidth:'420px' }}>
          <div style={{ fontSize:'4rem', marginBottom:'1.5rem' }}>🎉</div>
          <h1 style={{ fontSize:'2rem', marginBottom:'0.75rem', color:'var(--accent-3)' }}>Thank you!</h1>
          <p style={{ color:'var(--text-muted)', lineHeight:1.8, marginBottom:'2rem' }}>
            Your donation has been received. 100% of it goes directly to the charity you chose. Your generosity makes a real difference.
          </p>
          <div style={{ display:'flex', gap:'0.75rem', justifyContent:'center', flexWrap:'wrap' }}>
            <Link href="/charities" style={{
              padding:'0.75rem 1.5rem', borderRadius:'10px',
              border:'1px solid var(--border)', color:'var(--text-muted)', textDecoration:'none', fontWeight:600,
            }}>View Charities</Link>
            <Link href="/subscribe" style={{
              padding:'0.75rem 1.5rem', borderRadius:'10px',
              background:'linear-gradient(135deg,var(--accent),#9b63ff)', color:'#fff',
              textDecoration:'none', fontWeight:700,
              boxShadow:'0 0 20px rgba(124,106,255,0.3)',
            }}>Subscribe →</Link>
          </div>
        </div>
      </div>
    </>
  )
}
