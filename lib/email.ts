/**
 * Email Notifications — PuttForGood
 * Uses Resend (https://resend.com) — free tier: 3,000 emails/month
 * Install: npm install resend
 * Get API key: resend.com/api-keys
 */

// Simple email sender — works with Resend API
export async function sendEmail({
  to, subject, html,
}: { to: string; subject: string; html: string }) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.log('[Email] RESEND_API_KEY not set — skipping email to:', to)
    return { success: false, reason: 'No API key' }
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        from: 'PuttForGood <noreply@yourdomain.com>',
        to: [to], subject, html,
      }),
    })
    const data = await res.json()
    if (!res.ok) { console.error('[Email] Send error:', data); return { success: false, error: data } }
    return { success: true, id: data.id }
  } catch (err) {
    console.error('[Email] Network error:', err)
    return { success: false, error: err }
  }
}

// Email templates
export function welcomeEmail(name: string): string {
  return `
  <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#050508;color:#eeedf0;padding:2rem;border-radius:16px;">
    <h1 style="color:#9d8fff;font-size:1.8rem;margin-bottom:0.5rem;">Welcome to PuttForGood!</h1>
    <p style="color:#6b6a78;margin-bottom:1.5rem;">Hey ${name} — you're all set to play golf with purpose.</p>
    <p style="margin-bottom:1rem;">Here's what to do next:</p>
    <ul style="color:#6b6a78;line-height:2;">
      <li>✅ Subscribe to enter monthly draws</li>
      <li>⛳ Log your first Stableford score</li>
      <li>❤️ Choose a charity to support</li>
    </ul>
    <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" 
       style="display:inline-block;margin-top:1.5rem;padding:0.85rem 2rem;background:linear-gradient(135deg,#7c6aff,#00d9a3);color:#fff;border-radius:10px;text-decoration:none;font-weight:700;">
      Go to Dashboard →
    </a>
  </div>`
}

export function drawResultEmail(name: string, drawMonth: string, drawNumbers: number[], matched: boolean, matchType?: string, prize?: number): string {
  return `
  <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#050508;color:#eeedf0;padding:2rem;border-radius:16px;">
    <h1 style="color:#9d8fff;font-size:1.6rem;margin-bottom:0.5rem;">${drawMonth} Draw Results</h1>
    <p style="color:#6b6a78;margin-bottom:1.5rem;">Hi ${name}, the monthly draw has been published!</p>
    <div style="background:#0d0d12;border:1px solid #1e1e2a;border-radius:12px;padding:1.5rem;margin-bottom:1.5rem;">
      <p style="font-size:0.8rem;color:#4a4958;text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.75rem;">Winning Numbers</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${drawNumbers.map(n => `<span style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#7c6aff,#00d9a3);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;">${n}</span>`).join('')}
      </div>
    </div>
    ${matched ? `
    <div style="background:rgba(0,217,163,0.1);border:1px solid rgba(0,217,163,0.3);border-radius:12px;padding:1.25rem;margin-bottom:1rem;">
      <p style="color:#00d9a3;font-weight:700;font-size:1.1rem;">🎉 You won! ${matchType}</p>
      <p style="color:#6b6a78;">Prize: ₹${prize?.toLocaleString('en-IN')}</p>
      <p style="color:#6b6a78;font-size:0.85rem;margin-top:0.5rem;">Upload your score proof to claim your prize.</p>
    </div>
    <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/winnings" style="display:inline-block;padding:0.75rem 1.75rem;background:linear-gradient(135deg,#7c6aff,#9b63ff);color:#fff;border-radius:10px;text-decoration:none;font-weight:700;">
      Claim Prize →
    </a>` : `
    <p style="color:#6b6a78;">Better luck next month! Keep logging your scores.</p>
    <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/scores" style="display:inline-block;margin-top:0.75rem;padding:0.75rem 1.75rem;background:#13131a;border:1px solid #2a2a38;color:#eeedf0;border-radius:10px;text-decoration:none;">
      Update Scores →
    </a>`}
  </div>`
}

export function winnerAlertEmail(name: string, matchType: string, prize: number): string {
  return `
  <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#050508;color:#eeedf0;padding:2rem;border-radius:16px;">
    <h1 style="color:#f5c842;font-size:1.8rem;margin-bottom:0.5rem;">🏆 You're a Winner!</h1>
    <p style="color:#6b6a78;margin-bottom:1.5rem;">Congratulations ${name}!</p>
    <div style="background:rgba(245,200,66,0.08);border:1px solid rgba(245,200,66,0.25);border-radius:12px;padding:1.5rem;margin-bottom:1.5rem;">
      <p style="color:#f5c842;font-size:1.1rem;font-weight:700;margin-bottom:0.5rem;">${matchType}</p>
      <p style="font-size:2rem;font-weight:700;color:#eeedf0;">₹${prize.toLocaleString('en-IN')}</p>
    </div>
    <p style="color:#6b6a78;margin-bottom:1.25rem;">Upload a screenshot of your golf scores to claim your prize. Our team will verify and process the payment.</p>
    <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/winnings" style="display:inline-block;padding:0.85rem 2rem;background:linear-gradient(135deg,#7c6aff,#00d9a3);color:#fff;border-radius:10px;text-decoration:none;font-weight:700;">
      Upload Proof & Claim →
    </a>
  </div>`
}

export function payoutEmail(name: string, prize: number): string {
  return `
  <div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#050508;color:#eeedf0;padding:2rem;border-radius:16px;">
    <h1 style="color:#00d9a3;font-size:1.8rem;margin-bottom:0.5rem;">💸 Payout Processed!</h1>
    <p style="color:#6b6a78;margin-bottom:1.25rem;">Hi ${name}, your prize of ₹${prize.toLocaleString('en-IN')} has been approved and processed.</p>
    <p style="color:#6b6a78;">Keep playing and supporting your favourite charity!</p>
  </div>`
}
