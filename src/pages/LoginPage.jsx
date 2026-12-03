import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../services/firebase'

export default function LoginPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      await signInWithEmailAndPassword(auth, email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      alert('Invalid credentials')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <div className="max-w-md mx-auto py-12 px-6">
        <form onSubmit={handleLogin} className="space-y-6">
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
          <div>
            <label className="block text-sm font-medium mb-2 text-text">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md py-3 px-4 text-base font-medium transition-colors bg-accent text-bg hover:bg-neonPulse"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  )
}