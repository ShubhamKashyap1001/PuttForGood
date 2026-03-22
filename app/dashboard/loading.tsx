export default function DashboardLoading() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ height: '2.5rem', width: '280px', background: 'var(--surface)', borderRadius: '8px', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(175px,1fr))', gap: '1rem' }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ height: '110px', background: 'var(--surface)', borderRadius: '12px', animation: 'pulse 1.5s ease-in-out infinite' }} />
        ))}
      </div>
      <div style={{ height: '280px', background: 'var(--surface)', borderRadius: '14px', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  )
}
