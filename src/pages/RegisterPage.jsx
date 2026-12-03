import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../services/firebase'

export default function RegisterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  const handleRegister = async (e) => {
    e.preventDefault()
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password)
      await setDoc(doc(db, 'users', userCred.user.uid), {
        displayName: name || email.split('@')[0],
        email: userCred.user.email,
        photoURL: userCred.user.photoURL,
        createdAt: new Date(),
        lastLoginAt: new Date(),
        subscriptionPlan: 'FREE',
        accountStatus: 'active',
        preferences: {},
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      alert('Registration failed: ' + (err.message || 'Unknown error'))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <div className="max-w-md mx-auto py-12 px-6">
        <form onSubmit={handleRegister} className="space-y-6">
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
            className="w-full rounded-md py-3 px-4 text-base font-medium transition-colors bg-gradient-to-r from-accent to-neonPulse text-bg hover:opacity-90"
          >
            Create Account
          </button>
        </form>
      </div>
    </div>
  )
}