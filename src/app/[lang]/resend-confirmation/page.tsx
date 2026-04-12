'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function ResendPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage('Verification email has been resent. Please check your inbox.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
      <div className="w-full max-w-md p-8 relative">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-3xl space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-white">Resend Confirmation</h1>
            <p className="text-gray-400">Enter your email to receive a new verification link</p>
          </div>

          <form onSubmit={handleResend} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Email Address</label>
              <input
                type="email"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && <div className="text-red-500 text-sm text-center font-medium bg-red-500/10 p-3 rounded-xl border border-red-500/20">{error}</div>}
            {message && <div className="text-green-500 text-sm text-center font-medium bg-green-500/10 p-3 rounded-xl border border-green-500/20">{message}</div>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Verification Link'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
