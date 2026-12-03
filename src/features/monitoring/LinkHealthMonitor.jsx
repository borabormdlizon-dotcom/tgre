import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, getDocs, doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../../services/firebase'

export default function LinkHealthMonitor() {
  const { user } = useAuth()
  const [links, setLinks] = useState([])
  const [monitoringInterval, setMonitoringInterval] = useState(300)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [checkHistory, setCheckHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetchLinks = async () => {
      try {
        const ref = collection(db, 'users', user.uid, 'links')
        const snap = await getDocs(ref)
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        setLinks(data)
      } catch (err) {
        console.error('Error fetching links:', err)
      }
      setLoading(false)
    }
    fetchLinks()
  }, [user])

  const checkLinkHealth = async (url) => {
    try {
      const parsed = new URL(url)
      if (
        parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname.startsWith('10.') ||
        parsed.hostname.startsWith('172.16.') ||
        parsed.hostname.startsWith('172.31.') ||
        parsed.hostname.startsWith('192.168.')
      ) {
        return { url, status: 'error', httpCode: 0, responseTime: 0, error: 'Blocked: private/localhost address', checkedAt: new Date() }
      }
      const start = Date.now()
      const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000) })
      const rt = Date.now() - start
      return {
        url,
        status: res.ok ? 'healthy' : res.status >= 500 ? 'error' : 'warning',
        httpCode: res.status,
        responseTime: rt,
        error: res.ok ? null : `HTTP ${res.status}`,
        checkedAt: new Date(),
      }
    } catch (err) {
      return { url, status: 'error', httpCode: 0, responseTime: 0, error: err.message, checkedAt: new Date() }
    }
  }

  const runCheck = async () => {
    setIsMonitoring(true)
    const results = await Promise.all(links.map(checkLinkHealth))
    setCheckHistory(prev => [...results, ...prev].slice(0, 50))
    setIsMonitoring(false)
  }

  const getStatus = (status) => {
    switch (status) {
      case 'healthy': return { bg: 'from-green-500 to-emerald-500', text: 'Healthy' }
      case 'warning': return { bg: 'from-yellow-500 to-orange-500', text: 'Warning' }
      case 'error': return { bg: 'from-red-500 to-rose-500', text: 'Error' }
      default: return { bg: 'from-gray-500 to-slate-500', text: 'Unknown' }
    }
  }

  const formatAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 60000)
    if (diff < 1) return 'Just now'
    if (diff < 60) return `${diff} min ago`
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
    return `${Math.floor(diff / 1440)}d ago`
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <h3 className="text-xl font-medium mb-2">Loading Health Monitor...</h3>
          <p className="text-muted/60">Please wait while we fetch your links.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <span className="text-xl font-semibold tracking-wide">Link Health Monitor</span>
          <div className="flex items-center gap-3">
            <select
              value={monitoringInterval}
              onChange={(e) => setMonitoringInterval(parseInt(e.target.value))}
              className="rounded-md border border-border px-4 py-2 bg-card text-sm focus:outline-none focus:border-accent"
            >
              <option value="300">5 min</option>
              <option value="600">10 min</option>
              <option value="900">15 min</option>
              <option value="1800">30 min</option>
              <option value="3600">1 hour</option>
            </select>
            <button
              onClick={runCheck}
              disabled={isMonitoring}
              className={`px-4 py-2 rounded-md text-sm font-medium text-bg transition-colors ${isMonitoring ? 'opacity-50 cursor-not-allowed bg-red-500' : 'bg-accent hover:bg-neonPulse'}`}
            >
              {isMonitoring ? 'Checking...' : 'Check Now'}
            </button>
          </div>
        </div>
      </header>

      <main className="p-6">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl bg-card border border-border p-6">
            <p className="text-sm text-muted/60 mb-1">Total Checked</p>
            <p className="text-3xl font-bold">{links.length}</p>
          </div>
          <div className="rounded-2xl bg-card border border-border p-6">
            <p className="text-sm text-muted/60 mb-1">Healthy</p>
            <p className="text-3xl font-bold text-green-500">{links.filter(l => l.statusCheck?.status === 'healthy').length || 0}</p>
          </div>
          <div className="rounded-2xl bg-card border border-border p-6">
            <p className="text-sm text-muted/60 mb-1">Warnings</p>
            <p className="text-3xl font-bold text-yellow-500">{links.filter(l => l.statusCheck?.status === 'warning').length || 0}</p>
          </div>
          <div className="rounded-2xl bg-card border border-border p-6">
            <p className="text-sm text-muted/60 mb-1">Errors</p>
            <p className="text-3xl font-bold text-red-500">{links.filter(l => l.statusCheck?.status === 'error').length || 0}</p>
          </div>
        </section>

        <section className="mb-8 rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Monitoring Status</h3>
          <div className="flex items-center gap-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${isMonitoring ? 'bg-red-500 text-bg' : 'bg-green-500 text-bg'}`}>
              {isMonitoring ? 'Active' : 'Paused'}
            </div>
            <span className="text-muted/60">
              Interval: {Math.floor(monitoringInterval / 60)}m {monitoringInterval % 60}s
            </span>
          </div>
        </section>

        <section className="rounded-2xl bg-card border border-border p-6 max-h-[500px] overflow-y-auto">
          <h3 className="text-lg font-medium mb-4">Check History</h3>
          {checkHistory.length === 0 && (
            <p className="text-muted/60 text-sm py-8">No checks yet. Click "Check Now" to start monitoring.</p>
          )}
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted p-3">URL</th>
                <th className="text-left text-xs font-medium text-muted p-3">Status</th>
                <th className="text-left text-xs font-medium text-muted p-3">Response</th>
                <th className="text-left text-xs font-medium text-muted p-3">Error</th>
                <th className="text-left text-xs font-medium text-muted p-3">Checked At</th>
              </tr>
            </thead>
            <tbody>
              {checkHistory.slice(0, 20).map((check, i) => (
                <tr key={i} className="border-b border-border">
                  <td className="p-3 truncate w-64">
                    <div className="text-xs text-muted/60">{check.url ? new URL(check.url).hostname : '—'}</div>
                    <div className="text-xs truncate">{check.url.substring(0, 40)}{check.url.length > 40 ? '...' : ''}</div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatus(check.status).bg}`}>{getStatus(check.status).text}</span>
                  </td>
                  <td className="p-3 text-right text-sm text-muted">{check.responseTime}ms</td>
                  <td className="p-3 text-xs text-muted/60">{check.error ? check.error.substring(0, 40) : '—'}</td>
                  <td className="p-3 text-xs text-muted">{formatAgo(check.checkedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  )
}