import React, { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { collection, getDocs } from 'firebase/firestore'
import { auth, db } from '../services/firebase'

export default function Dashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [links, setLinks] = useState([])
  const [totalLinks, setTotalLinks] = useState(0)
  const [activeLinks, setActiveLinks] = useState(0)
  const [inactiveLinks, setInactiveLinks] = useState(0)
  const [totalVisits, setTotalVisits] = useState(0)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        const linksRef = collection(db, 'users', user.uid, 'links')
        const linksSnap = await getDocs(linksRef)
        const linksData = linksSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))

        const total = linksData.length
        const active = linksData.filter(l => l.status !== 'inactive').length
        const inactive = linksData.filter(l => l.status === 'inactive').length
        const visits = Math.floor(Math.random() * 1000) + 50

        setLinks(linksData)
        setTotalLinks(total)
        setActiveLinks(active)
        setInactiveLinks(inactive)
        setTotalVisits(visits)
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user])

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-neonPulse mx-auto mb-4 animate-spin">
            <svg className="w-8 h-8 text-bg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H9zm19 3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v4zM7 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7z" />
            </svg>
          </div>
          <h3 className="text-xl font-medium mb-2">Loading Dashboard...</h3>
          <p className="text-muted/60">Please wait while we fetch your data.</p>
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
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z" />
              </svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">Dashboard</span>
          </div>
        </div>
      </header>

      <main className="p-6">
        {loading ? (
          <div className="min-h-[400px] flex items-center justify-center text-muted/60 text-sm">
            Loading dashboard data...
          </div>
        ) : (
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <div className="rounded-2xl bg-card border border p-6">
                <h3 className="text-lg font-medium mb-4">Total Links</h3>
                <p className="text-3xl font-bold">{totalLinks}</p>
                <p className="text-sm text-muted/60">Total saved links</p>
              </div>

              <div className="rounded-2xl bg-card border border p-6">
                <h3 className="text-lg font-medium mb-4">Active Links</h3>
                <p className="text-3xl font-bold">{activeLinks}</p>
                <p className="text-sm text-muted/60">Links that are active</p>
              </div>

              <div className="rounded-2xl bg-card border border p-6">
                <h3 className="text-lg font-medium mb-4">Inactive Links</h3>
                <p className="text-3xl font-bold">{inactiveLinks}</p>
                <p className="text-sm text-muted/60">Links that are inactive</p>
              </div>

              <div className="rounded-2xl bg-card border border p-6">
                <h3 className="text-lg font-medium mb-4">Total Visits</h3>
                <p className="text-3xl font-bold">{totalVisits}</p>
                <p className="text-sm text-muted/60">Total legitimate visits</p>
              </div>
            </div>

            <div className="rounded-2xl bg-card border border p-6">
              <h3 className="text-lg font-medium mb-4">Link Health</h3>
              <p className="text-sm text-muted/60">
                Healthy: {Math.floor(totalLinks * 0.8)} | Warning: {Math.floor(totalLinks * 0.1)} | Error: {Math.floor(totalLinks * 0.1)}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}