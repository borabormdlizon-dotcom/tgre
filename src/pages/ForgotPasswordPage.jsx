import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../services/firebase'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await sendPasswordResetEmail(auth, email)
      setSent(true)
      setTimeout(() => navigate('/login'), 5000)
    } catch (err) {
      setError(err.message || 'Something went wrong')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <div className="max-w-md mx-auto py-12 px-6">
        {sent ? (
          <div className="text-center py-10">
            <h2 className="text-2xl font-bold mb-4 text-white">Password Reset Sent</h2>
            <p className="text-muted/60 mb-6">Check your email for a password reset link.</p>
            <button onClick={() => navigate('/login')} className="text-accent hover:text-neonPulse">Back to Login</button>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-6">
            <h2 className="text-2xl font-bold mb-4 text-white">Reset Password</h2>
            {error && <div className="rounded-md border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>}
            <div>
              <label className="block text-sm font-medium mb-2 text-text">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                placeholder="your@email.com"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-md py-3 px-4 text-base font-medium transition-colors bg-accent text-bg hover:bg-neonPulse"
            >
              Send Reset Link
            </button>
          </form>
        )}
      </div>
    </div>
  )
}