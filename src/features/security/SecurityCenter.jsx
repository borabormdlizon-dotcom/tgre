import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../services/firebase'

export default function SecurityCenter() {
  const { user } = useAuth()
  const [loginActivity, setLoginActivity] = useState([])
  const [activeSessions, setActiveSessions] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    const fetchSecurity = async () => {
      try {
        const actSnap = await getDocs(collection(db, 'users', user.uid, 'adminLogs'))
        setLoginActivity(actSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)).slice(0, 20))
        const sessSnap = await getDocs(collection(db, 'users', user.uid, 'sessions'))
        setActiveSessions(sessSnap.docs.map(d => ({ id: d.id, ...d.data() })).slice(0, 10))
        const alertSnap = await getDocs(collection(db, 'users', user.uid, 'securityAlerts'))
        setAlerts(alertSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)).slice(0, 15))
      } catch (err) { console.error('Error fetching security data:', err) } finally { setLoading(false) }
    }
    fetchSecurity()
  }, [user])

  const formatTime = (t) => t ? new Date(t).toLocaleString() : '—'
  const severityColor = (s) => {
    switch (s) {
      case 'high': return 'bg-red-500/20 border-red-500/20 text-red-400'
      case 'medium': return 'bg-yellow-500/20 border-yellow-500/20 text-yellow-400'
      case 'low': return 'bg-green-500/20 border-green-500/20 text-green-400'
      default: return 'bg-gray-500/20 border-gray-500/20 text-gray-400'
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <h3 className="text-xl font-medium mb-2">Loading Security Center...</h3>
          <p className="text-muted/60">Please wait while we fetch your security data.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 5-10-10-5L12 2zm0 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" /></svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">Security Center</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => window.location.href = '/dashboard'} className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-muted hover:text-text hover:bg-border transition-colors">
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto">
        <section className="mb-8 rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Recent Login Activity</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted p-3">Date</th>
                <th className="text-left text-xs font-medium text-muted p-3">IP Address</th>
                <th className="text-left text-xs font-medium text-muted p-3">Location</th>
                <th className="text-left text-xs font-medium text-muted p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loginActivity.length > 0 ? loginActivity.map((a, i) => (
                <tr key={i} className="border-b border-border">
                  <td className="p-3 text-xs text-muted">{formatTime(a.timestamp)}</td>
                  <td className="p-3 text-xs text-muted">{a.ipAddress || '—'}</td>
                  <td className="p-3 text-xs text-muted">{a.location || '—'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${a.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {a.success ? 'Success' : 'Failed'}
                    </span>
                  </td>
                </tr>
              )) : <tr><td colSpan="4" className="p-8 text-center text-muted/60 text-sm">No login activity recorded.</td></tr>}
            </tbody>
          </table>
        </section>

        <section className="mb-8 rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Active Sessions</h3>
          {activeSessions.length > 0 ? (
            <div className="space-y-3">
              {activeSessions.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-md border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md flex items-center justify-center text-xs font-medium">
                      {s.device?.charAt(0) || 'D'}
                    </div>
                    <div className="font-medium truncate">{s.userAgent?.slice(0, 30) || '—'}</div>
                  </div>
                  <span className="text-xs text-muted/60">{formatTime(s.lastActivity)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted/60 text-sm py-8">No active sessions recorded.</p>
          )}
        </section>

        <section className="rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Suspicious Activity Alerts</h3>
          {alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <div key={i} className={`p-4 rounded-xl border border-border transition-colors hover:bg-card/50 ${severityColor(alert.severity)}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded flex-shrink-0 flex items-center justify-center">
                      <svg className={`w-3 h-3 ${alert.severity === 'high' ? 'text-red-400' : alert.severity === 'medium' ? 'text-yellow-400' : 'text-green-400'}`} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1-2c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" /></svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text truncate">{alert.message}</p>
                      <p className="text-captionXS text-muted/60">{formatTime(alert.timestamp)} • {alert.source}</p>
                    </div>
                    <button className="text-xs text-muted/60 hover:text-text transition-colors ml-auto">✕</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted/60 text-sm py-8">No suspicious activity detected.</p>
          )}
        </section>
      </main>
    </div>
  )
}