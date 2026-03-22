'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Upload } from 'lucide-react'

export default function WinnerProofUpload({ resultId }: { resultId: string }) {
  const supabase = createClient()
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [msg, setMsg] = useState('')

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // only images
    if (!file.type.startsWith('image/')) {
      setMsg('Please upload an image file (PNG, JPG etc)')
      return
    }

    setUploading(true)
    setMsg('')

    const filename = `proof_${resultId}_${Date.now()}.${file.name.split('.').pop()}`

    const { error: uploadError } = await supabase.storage
      .from('winner-proofs')
      .upload(filename, file)

    if (uploadError) {
      setMsg('Upload failed. Try again.')
      setUploading(false)
      return
    }

    const { data: urlData } = supabase.storage
      .from('winner-proofs')
      .getPublicUrl(filename)

    const { error: updateError } = await supabase
      .from('draw_results')
      .update({ proof_url: urlData.publicUrl })
      .eq('id', resultId)

    if (updateError) {
      setMsg('Something went wrong saving your proof.')
    } else {
      setMsg('Proof uploaded! We will review it shortly.')
      router.refresh()
    }

    setUploading(false)
  }

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px dashed var(--border)',
      borderRadius: '8px',
      padding: '1rem',
    }}>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        Upload a screenshot of your scores from the golf platform to claim this prize.
      </p>
      <label style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '6px',
        padding: '0.5rem 1rem',
        cursor: 'pointer',
        fontSize: '0.85rem',
        color: 'var(--text)',
      }}>
        <Upload size={14} />
        {uploading ? 'Uploading...' : 'Choose screenshot'}
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          disabled={uploading}
          style={{ display: 'none' }}
        />
      </label>
      {msg && (
        <p style={{
          marginTop: '0.6rem',
          fontSize: '0.8rem',
          color: msg.includes('!') ? 'var(--success)' : 'var(--danger)',
        }}>
          {msg}
        </p>
      )}
    </div>
  )
}