import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, addDoc, getDocs, doc, deleteDoc } from 'firebase/firestore'
import { auth, db } from '../../services/firebase'

export default function AutomationScheduler() {
  const { user } = useAuth()
  const [automations, setAutomations] = useState([])
  const [newAuto, setNewAuto] = useState({ name: '', taskType: 'healthCheck', schedule: 'hourly', startDate: new Date().toISOString().split('T')[0], endDate: '', timezone: 'UTC', isEnabled: true })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const snap = await getDocs(collection(db, 'users', user.uid, 'automations'))
        setAutomations(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) { console.error('Error fetching automations:', err) }
    }
    fetch()
  }, [user])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!user) return
    try {
      await addDoc(collection(db, 'users', user.uid, 'automations'), {
        ...newAuto,
        createdAt: new Date(),
        lastRunAt: null,
        nextRunAt: new Date()
      })
      setNewAuto({ name: '', taskType: 'healthCheck', schedule: 'hourly', startDate: new Date().toISOString().split('T')[0], endDate: '', timezone: 'UTC', isEnabled: true })
    } catch (err) { console.error('Error creating automation:', err) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this automation?')) return
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'automations', id))
    } catch (err) { console.error('Error deleting automation:', err) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z" /></svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">Automation Scheduler</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => window.location.href = '/dashboard'} className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-muted hover:text-text hover:bg-border transition-colors">
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        <section className="rounded-2xl bg-card border border-border p-6 mb-8">
          <h3 className="text-lg font-medium mb-4">Schedule New Automation</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-text">Automation Name</label>
              <input
                type="text"
                value={newAuto.name}
                onChange={(e) => setNewAuto({ ...newAuto, name: e.target.value })}
                placeholder="e.g., Daily Link Health Check"
                className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:border-accent bg-card"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-text">Task Type</label>
              <select
                value={newAuto.taskType}
                onChange={(e) => setNewAuto({ ...newAuto, taskType: e.target.value })}
                className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:border-accent bg-card"
              >
                <option value="healthCheck">Link Health Check</option>
                <option value="analyticsReport">Analytics Report</option>
                <option value="workspaceReminder">Workspace Reminder</option>
                <option value="dataExport">Data Export</option>
                <option value="expirationReminder">Link Expiration Reminder</option>
                <option value="backupScheduling">Backup Scheduling</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2 text-text">Repeat Interval</label>
              <select
                value={newAuto.schedule}
                onChange={(e) => setNewAuto({ ...newAuto, schedule: e.target.value })}
                className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:border-accent bg-card"
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-text">Start Date</label>
                <input
                  type="date"
                  value={newAuto.startDate}
                  onChange={(e) => setNewAuto({ ...newAuto, startDate: e.target.value })}
                  className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:border-accent bg-card"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-text">Timezone</label>
                <select
                  value={newAuto.timezone}
                  onChange={(e) => setNewAuto({ ...newAuto, timezone: e.target.value })}
                  className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:border-accent bg-card"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                  <option value="Europe/London">London</option>
                  <option value="Asia/Tokyo">Tokyo</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <input
                type="checkbox"
                checked={newAuto.isEnabled}
                onChange={(e) => setNewAuto({ ...newAuto, isEnabled: e.target.checked })}
                className="rounded border-border cursor-pointer"
              />
              <span className="text-muted/60">Automation will run on schedule</span>
            </div>
            <button type="submit" className="w-full rounded-md py-3 px-4 text-base font-medium transition-colors bg-gradient-to-r from-accent to-neonPulse text-bg hover:opacity-90">
              Schedule Automation
            </button>
          </form>
        </section>

        <section className="rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Scheduled Automations</h3>
          {automations.length === 0 ? (
            <p className="text-muted/60 text-sm py-8">No automations scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {automations.map((a) => (
                <div key={a.id} className="p-4 rounded-xl bg-card/50 border border-border">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium">{a.name}</h4>
                    <span className={`text-xs font-medium ${a.isEnabled ? 'text-green-500' : 'text-red-500'}`}>
                      {a.isEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-muted/60 mb-2">
                    {a.taskType.replace(/([A-Z])/g, ' $1')} • {a.schedule} • {a.timezone}
                  </p>
                  <p className="text-xs text-muted/60">
                    Last run: {a.lastRunAt ? new Date(a.lastRunAt).toLocaleDateString() : 'Never'}
                  </p>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors mt-2"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}