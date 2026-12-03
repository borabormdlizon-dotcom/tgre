import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../services/firebase'
import {
  ResponsiveContainer,
  LineChart as RLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart as RBarChart,
  Bar,
  PieChart as RPieChart,
  Pie,
  Cell,
} from 'recharts'

const PERIODS = {
  '24h': { label: 'Today', days: 1 },
  '7d': { label: 'Last 7 Days', days: 7 },
  '30d': { label: 'Last 30 Days', days: 30 },
  '90d': { label: 'Last 90 Days', days: 90 },
}

const COLORS = ['#a855f7', '#06d6a0', '#f472b6', '#3b82f6', '#8b5cf6', '#ec4899']

export default function AnalyticsCenter() {
  const { user } = useAuth()
  const [selectedPeriod, setSelectedPeriod] = useState('30d')
  const [analyticsData, setAnalyticsData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    const fetchAnalytics = async () => {
      try {
        const ref = collection(db, 'users', user.uid, 'analytics')
        const snap = await getDocs(ref)
        const data = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
        setAnalyticsData(data)
      } catch (err) {
        console.error('Error fetching analytics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [user])

  const filtered = useMemo(() => {
    const days = PERIODS[selectedPeriod]?.days ?? 30
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)
    return analyticsData.filter((d) => d.timestamp && new Date(d.timestamp) >= cutoff)
  }, [analyticsData, selectedPeriod])

  const groupedData = useMemo(() => {
    const days = PERIODS[selectedPeriod]?.days ?? 30
    const now = new Date()
    const daily = {}
    filtered.forEach((item) => {
      const key = new Date(item.timestamp).toISOString().split('T')[0]
      daily[key] = (daily[key] || 0) + (item.visits || 1)
    })
    const result = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const key = d.toISOString().split('T')[0]
      result.push({
        name: `${d.getMonth() + 1}/${d.getDate()}`,
        visits: daily[key] || 0,
      })
    }
    return result
  }, [filtered, selectedPeriod])

  const browserDistribution = useMemo(() => {
    const map = {}
    filtered.forEach((item) => {
      const b = item.browser || 'Unknown'
      map[b] = (map[b] || 0) + 1
    })
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [filtered])

  const deviceDistribution = useMemo(() => {
    const map = {}
    filtered.forEach((item) => {
      const dv = item.device || 'Unknown'
      map[dv] = (map[dv] || 0) + 1
    })
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [filtered])

  const topLinks = useMemo(() => {
    const map = {}
    filtered.forEach((item) => {
      if (!item.linkId) return
      map[item.linkId] = (map[item.linkId] || 0) + (item.visits || 1)
    })
    return Object.entries(map)
      .map(([linkId, visits]) => ({ linkId, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 5)
  }, [filtered])

  const totalVisits = filtered.reduce((sum, d) => sum + (d.visits || 1), 0)
  const uniqueVisitors = new Set(filtered.map((d) => d.visitorId).filter(Boolean)).size
  const totalClicks = filtered.filter((d) => d.type === 'click').length

  const handleCSVExport = () => {
    const header = ['timestamp', 'visits', 'browser', 'device', 'linkId', 'type']
    const rows = [header.join(',')]
    filtered.forEach((item) => {
      rows.push(
        [
          item.timestamp || '',
          item.visits || 1,
          item.browser || '',
          item.device || '',
          item.linkId || '',
          item.type || '',
        ]
          .map((f) => `"${String(f).replace(/"/g, '""')}"`)
          .join(',')
      )
    })
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `smartlink-analytics${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <h3 className="text-xl font-medium mb-2">Loading Analytics...</h3>
          <p className="text-muted/60">Please wait while we fetch your data.</p>
        </div>
      </div>
    )
  }

  const statCards = [
    { label: 'Total Visits', value: totalVisits },
    { label: 'Unique Visitors', value: uniqueVisitors },
    { label: 'Total Clicks', value: totalClicks },
    { label: 'Top Link', value: topLinks[0] ? topLinks[0].linkId.slice(0, 8) : '—' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <span className="text-xl font-semibold tracking-wide">Analytics Center</span>
          <div className="flex items-center gap-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="rounded-md border border-border px-4 py-2 bg-card text-sm focus:outline-none focus:border-accent"
            >
              {Object.entries(PERIODS).map(([key, p]) => (
                <option key={key} value={key}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              onClick={handleCSVExport}
              className="px-4 py-2 rounded-md text-sm font-medium text-bg bg-accent hover:bg-neonPulse transition-colors"
            >
              Export CSV
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="rounded-2xl bg-card border border-border p-6">
              <p className="text-sm text-muted/60 mb-1">{s.label}</p>
              <p className="text-3xl font-bold tracking-tight">{s.value}</p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Traffic Over Time</h3>
          {filtered.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RLineChart data={groupedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2a" />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#11111a', border: '1px solid #1e1e2a' }} />
                  <Line type="monotone" dataKey="visits" stroke="#a855f7" strokeWidth={2} dot={false} />
                </RLineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted/60 text-sm py-8">No traffic data for this period.</p>
          )}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="rounded-2xl bg-card border border-border p-6">
            <h3 className="text-lg font-medium mb-4">Browser Distribution</h3>
            {browserDistribution.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RBarChart data={browserDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2a" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip contentStyle={{ background: '#11111a', border: '1px solid #1e1e2a' }} />
                    <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </RBarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-muted/60 text-sm py-8">No browser data yet.</p>
            )}
          </div>

          <div className="rounded-2xl bg-card border border-border p-6">
            <h3 className="text-lg font-medium mb-4">Device Distribution</h3>
            {deviceDistribution.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RPieChart>
                    <Pie data={deviceDistribution} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {deviceDistribution.map((entry, i) => (
                        <Cell key={entry.name} fill={COLORS[i] || COLORS[0]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#11111a', border: '1px solid #1e1e2a' }} />
                  </RPieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-muted/60 text-sm py-8">No device data yet.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Top Performing Links</h3>
          {topLinks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
          <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs font-medium text-muted p-3">Link ID</th>
                  <th className="text-left text-xs font-medium text-muted p-3">Visits</th>
                </tr>
              </thead>
              <tbody>
                {topLinks.map((l) => (
                  <tr key={l.linkId} className="border-b border-border">
                    <td className="p-3 font-medium truncate">{l.linkId}</td>
                    <td className="p-3 text-muted/60">{l.visits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          ) : (
            <p className="text-muted/60 text-sm py-8">No link data yet. Add links to get analytics.</p>
          )}
        </section>
      </main>
    </div>
  )
}