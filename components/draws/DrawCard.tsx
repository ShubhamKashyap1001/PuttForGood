'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

type Draw = {
  id: string
  month: number
  year: number
  draw_numbers: number[]
  prize_pool_total: number
  jackpot_rollover: number
}

type Result = {
  draw_id: string
  match_type: string
  prize_amount: number
  payment_status: string
} | null

type Props = {
  draw: Draw
  myResult: Result
  monthLabel: string
}

const matchColors: Record<string, string> = {
  '5-match': 'var(--accent)',
  '4-match': 'var(--accent-2)',
  '3-match': 'var(--accent-3)',
}

const statusColors: Record<string, string> = {
  pending:  'var(--text-muted)',
  approved: 'var(--accent)',
  rejected: 'var(--danger)',
  paid:     'var(--success)',
}

export default function DrawCard({ draw, myResult, monthLabel }: Props) {
  const [open, setOpen] = useState(false)

  const won = !!myResult
  const matchColor = myResult ? matchColors[myResult.match_type] : null

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1px solid ${won ? 'rgba(200,245,90,0.3)' : 'var(--border)'}`,
      borderRadius: '12px',
      overflow: 'hidden',
      transition: 'border-color 0.2s',
    }}>
      {/* Header row */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          {/* Month badge */}
          <div style={{
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '0.4rem 0.9rem',
            minWidth: '72px',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: '1.1rem',
              fontFamily: 'Instrument Serif, serif',
              color: 'var(--text)',
              lineHeight: 1,
            }}>
              {monthLabel}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {draw.year}
            </div>
          </div>

          {/* Draw numbers preview */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {(draw.draw_numbers || []).map((n, i) => (
              <span key={i} style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text)',
              }}>
                {n}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Result pill */}
          {won ? (
            <span style={{
              background: `${matchColor}18`,
              border: `1px solid ${matchColor}50`,
              color: matchColor!,
              padding: '0.3rem 0.85rem',
              borderRadius: '20px',
              fontSize: '0.78rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}>
              {myResult!.match_type} ✓
            </span>
          ) : (
            <span style={{
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
            }}>
              No match
            </span>
          )}

          <ChevronDown
            size={16}
            style={{
              color: 'var(--text-muted)',
              transform: open ? 'rotate(180deg)' : 'rotate(0)',
              transition: 'transform 0.2s',
              flexShrink: 0,
            }}
          />
        </div>
      </button>

      {/* Expanded detail */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              borderTop: '1px solid var(--border)',
              padding: '1.25rem 1.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '1.25rem',
            }}>
              {/* Prize pool */}
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Prize Pool
                </div>
                <div style={{ fontSize: '1.5rem', fontFamily: 'Instrument Serif, serif', color: 'var(--accent-2)' }}>
                  £{(draw.prize_pool_total || 0).toFixed(2)}
                </div>
              </div>

              {/* Jackpot rollover */}
              {draw.jackpot_rollover > 0 && (
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Jackpot Rollover
                  </div>
                  <div style={{ fontSize: '1.5rem', fontFamily: 'Instrument Serif, serif', color: 'var(--accent)' }}>
                    £{draw.jackpot_rollover.toFixed(2)}
                  </div>
                </div>
              )}

              {/* My result */}
              {won && (
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    My Prize
                  </div>
                  <div style={{ fontSize: '1.5rem', fontFamily: 'Instrument Serif, serif', color: matchColor! }}>
                    £{(myResult!.prize_amount || 0).toFixed(2)}
                  </div>
                  <div style={{
                    marginTop: '0.3rem',
                    fontSize: '0.75rem',
                    color: statusColors[myResult!.payment_status] || 'var(--text-muted)',
                  }}>
                    {myResult!.payment_status}
                  </div>
                </div>
              )}

              {/* Prize breakdown */}
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Split
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {[
                    { label: '5 match', pct: '40%', color: 'var(--accent)' },
                    { label: '4 match', pct: '35%', color: 'var(--accent-2)' },
                    { label: '3 match', pct: '25%', color: 'var(--accent-3)' },
                  ].map(row => (
                    <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: row.color, flexShrink: 0,
                      }} />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {row.label}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text)', marginLeft: 'auto' }}>
                        {row.pct}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}