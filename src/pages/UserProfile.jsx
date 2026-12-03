import React, { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db } from '../services/firebase'

export default function UserProfile() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    photoURL: user?.photoURL || ''
  })

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    const fetchProfile = async () => {
      try {
        const userRef = doc(db, 'users', user.uid)
        const userSnap = await getDoc(userRef)

        if (userSnap.exists()) {
          const data = userSnap.data()
          setProfile({
            displayName: data.displayName || user.displayName || '',
            email: data.email || user.email || '',
            photoURL: data.photoURL || user.photoURL || ''
          })
        } else {
          await setDoc(doc(db, 'users', user.uid), {
            displayName: user.displayName || user.email?.split('@')[0] || '',
            email: user.email,
            photoURL: user.photoURL,
            createdAt: new Date(),
            lastLoginAt: new Date(),
            subscriptionPlan: 'FREE',
            accountStatus: 'active',
            preferences: {}
          })
          setProfile({
            displayName: user.displayName || user.email?.split('@')[0] || '',
            email: user.email,
            photoURL: user.photoURL
          })
        }
      } catch (err) {
        console.error('Error fetching profile:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [user])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-neonPulse mx-auto mb-4 animate-spin">
            <svg className="w-8 h-8 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H9zm19 3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v4zM7 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7z" /></svg>
          </div>
          <h3 className="text-xl font-medium mb-2">Loading Profile...</h3>
          <p className="text-muted/60">Please wait while we fetch your profile data.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z" /></svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">Profile</span>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-2xl mx-auto">
        <section className="mb-8 text-center">
          <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-accent to-neonPulse mx-auto mb-4 flex items-center justify-center">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt="Profile" className="w-full h-full rounded-lg object-cover" />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2">
                <svg className="w-8 h-8 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 5-10-10-5L12 2zm0 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" /></svg>
                <span className="text-2xl font-bold">{profile.displayName?.substring(0, 2) || 'A'}</span>
              </div>
            )}
          </div>

          <h2 className="text-2xl font-bold mb-2">{profile.displayName || ''}</h2>
          <p className="text-muted/60">{profile.email || 'No email on file'}</p>
        </section>

        <section className="rounded-2xl bg-card border border p-6">
          <h3 className="text-lg font-medium mb-4">Account Information</h3>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <p className="text-sm text-muted/60 mb-2">Member Since</p>
              <p className="font-medium">{new Date().toLocaleDateString('en-US', { year: 'numeric' })}</p>
            </div>
            <div>
              <p className="text-sm text-muted/60 mb-2">Account Status</p>
              <p className="font-medium text-green-500">Active</p>
            </div>
            <div>
              <p className="text-sm text-muted/60 mb-2">Subscription Plan</p>
              <p className="font-medium">FREE</p>
            </div>
            <div>
              <p className="text-sm text-muted/60 mb-2">Last Login</p>
              <p className="font-medium">{new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-card border border p-6 mt-6">
          <h3 className="text-lg font-medium mb-4">Security Settings</h3>
          <p className="text-sm text-muted/60">
            Manage your security preferences and connected devices.
          </p>
          <button onClick={() => window.location.href = '/security-center'} className="w-full rounded-md py-2 px-4 text-sm font-medium text-accent hover:bg-accent/10 transition-colors mt-3">
            View Security Center
          </button>
        </section>
      </main>
    </div>
  )
}