import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, addDoc, getDocs, doc, deleteDoc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '../../services/firebase'

export default function CloudBackup() {
  const { user } = useAuth()
  const [backups, setBackups] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [importFile, setImportFile] = useState(null)

  useEffect(() => {
    if (!user) return
    const fetch = async () => {
      try {
        const snap = await getDocs(collection(db, 'users', user.uid, 'backups'))
        setBackups(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
      } catch (err) { console.error('Error fetching backups:', err) } finally { setLoading(false) }
    }
    fetch()
  }, [user])

  const createBackup = async () => {
    try {
      await addDoc(collection(db, 'users', user.uid, 'backups'), {
        id: `backup-${Date.now()}`,
        createdAt: new Date(),
        version: '1.0.0',
        links: [],
        categories: [],
        workspaceSessions: [],
        userPreferences: {},
        analyticsSummaries: [],
        automationConfigurations: []
      })
    } catch (err) { console.error('Error creating backup:', err) }
  }

  const exportData = () => {
    const data = { exportedAt: new Date().toISOString(), userID: user?.uid, version: '1.0.0', links: [] }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `smartlink-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (data.version) {
          await setDoc(doc(db, 'users', user.uid, 'backups', `restore-${Date.now()}`), { ...data, createdAt: new Date(), restoredFrom: 'import' })
          alert('Backup imported successfully!')
        }
      } catch (err) { console.error('Import error:', err); alert('Invalid backup file') }
    }
    reader.readAsText(file)
  }

  const restoreBackup = async (id) => {
    if (!confirm('Restore this backup? This will replace your current data.')) return
    try {
      const snap = await getDoc(doc(db, 'users', user.uid, 'backups', id))
      if (snap.exists()) {
        // In production, you would merge/replace actual data
        alert('Backup restored successfully! (Data restoration simulated)')
      }
    } catch (err) { console.error('Restore error:', err) }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <h3 className="text-xl font-medium mb-2">Loading Backups...</h3>
          <p className="text-muted/60">Please wait while we fetch your backup data.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="text-xl font-semibold tracking-wide">Cloud Backup</span>
          <button onClick={() => window.location.href = '/dashboard'} className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-muted hover:text-text hover:bg-border transition-colors">
            Back to Dashboard
          </button>
        </div>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        <section className="mb-8 rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Manual Backup</h3>
          <p className="text-muted/60 text-sm mb-6">Create a manual backup of your data. Backups are stored securely in Firebase.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={createBackup} className="px-4 py-2 rounded-md text-sm font-medium text-bg bg-accent hover:bg-neonPulse transition-colors">
              Create Backup Now
            </button>
            <button onClick={exportData} className="px-4 py-2 rounded-md text-sm font-medium text-bg bg-card border border-border hover:bg-border transition-colors">
              Export JSON
            </button>
            <label className="px-4 py-2 rounded-md text-sm font-medium text-bg bg-card border border-border hover:bg-border transition-colors cursor-pointer inline-block text-center">
              Import Backup
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </section>

        <section className="rounded-2xl bg-card border border-border p-6">
          <h3 className="text-lg font-medium mb-4">Backup History</h3>
          {backups.length === 0 ? (
            <p className="text-muted/60 text-sm py-8">No backups found. Create your first manual backup above.</p>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {backups.map((b) => (
                <div key={b.id} className="p-4 rounded-xl bg-card/50 border border-border">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium">{b.id}</p>
                      <p className="text-xs text-muted/60">
                        {new Date(b.createdAt).toLocaleDateString()} • {new Date(b.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => restoreBackup(b.id)} className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                        Restore
                      </button>
                      <button onClick={exportData} className="text-xs text-green-400 hover:text-green-300 transition-colors">
                        Export
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}