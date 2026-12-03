import React, { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, getDocs, addDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore'
import { auth, db } from '../../services/firebase'

export default function Workspace() {
  const { user } = useAuth()
  const [tabs, setTabs] = useState([])
  const [loading, setLoading] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const dragRef = useRef(null)

  useEffect(() => {
    if (!user) return

    const fetchWorkspaces = async () => {
      try {
        const workspacesRef = collection(db, 'users', user.uid, 'workspaces')
        const workspacesSnap = await getDocs(workspacesRef)

        const workspacesData = workspacesSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))

        if (workspacesData.length > 0) {
          const latestSession = workspacesData.sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
          )[0]

          setTabs(latestSession.tabs || [])
        }
      } catch (err) {
        console.error('Error fetching workspaces:', err)
        setTabs([])
      }
      setLoading(false)
    }

    fetchWorkspaces()
  }, [user])

  const saveWorkspace = async (tabsToSave) => {
    if (!user) return
    try {
      const workspacesRef = collection(db, 'users', user.uid, 'workspaces')
      await addDoc(workspacesRef, {
        tabs: tabsToSave,
        updatedAt: new Date()
      })
    } catch (err) {
      console.error('Error saving workspace:', err)
    }
  }

  const handleCloseTab = (tabId) => {
    setTabs(tabs.filter(t => t.id !== tabId))
    saveWorkspace(tabs)
  }

  const handleCloseAllTabs = () => {
    setTabs([])
    saveWorkspace([])
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border-border">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-neonPulse mx-auto mb-4 animate-spin">
            <svg className="w-8 h-8 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H9zm19 3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v4zM7 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7z" /></svg>
          </div>
          <h3 className="text-xl font-medium mb-2">Loading Workspace...</h3>
          <p className="text-muted/60">Please wait while we fetch your workspace data.</p>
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
            <span className="text-xl font-semibold tracking-wide">Workspace</span>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => window.location.href = '/dashboard'} className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-muted hover:text-text hover:bg-border transition-colors">
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="p-6">
        <div className="relative">
          <div className="border-b border-border mb-4 px-6">
            {tabs.length === 0 && (
              <div className="text-muted/60 text-sm py-8">
                No tabs open. Add URLs below to get started.
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {tabs.map((tab, tabIndex) => (
                <div
                  key={tab.id}
                  ref={tabIndex === 0 ? dragRef : null}
                  onMouseDown={(e) => e.preventDefault()}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${tab.isActive ? 'bg-accent text-bg' : 'text-muted/70 hover:bg-border transition-all'}`}
                  style={{ width: `${100 / Math.max(tabs.length, 1)}%` }}
                >
                  <span className="truncate max-w-xs">{tab.title || tab.url.substring(0, 25)}</span>
                </div>
              ))}
              <div
                onClick={() => {
                  const newTab = {
                    id: Date.now().toString(),
                    title: 'New Tab',
                    url: '',
                    isActive: true,
                    loading: true,
                    error: false
                  }
                  setTabs(prev => [...prev, newTab])
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer hover:bg-border/50 border border-border`}
              >
                <svg className="w-3 h-3 text-muted/60" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5v14M5 12h14" /></svg>
                Add Tab
              </div>
            </div>
          </div>

          <div className="min-h-[400px]">
            {tabs.length === 0 ? (
              <div className="min-h-[400px] flex items-center justify-center text-muted/60 text-sm">
                No tabs open. Add URLs above to get started.
              </div>
            ) : (
              <div className="flex gap-4 pt-4">
                {tabs.map((tab, tabIndex) => (
                  <div key={tab.id} className={`opacity-${isDragging && dragRef.current?.id === tab.id ? 0.5 : 1} transition-opacity`} style={{ flex: `0 0 ${100 / Math.max(tabs.length, 1)}%` }}>
                    <div className="rounded-xl bg-card border border p-4 min-h-[300px]">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-accent to-neonPulse text-bg">
                          {tab.url ? tab.url.substring(0, 2).toUpperCase() : 'L'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{tab.title || 'New Tab'}</h4>
                          <p className="text-muted/60 text-sm truncate line-clamp-2">
                            {tab.url ? tab.url.substring(0, 50) + (tab.url.length > 50 ? '...' : '') : 'Enter a URL to preview'}
                          </p>
                        </div>
                        <div className="w-6 h-6 rounded-md flex items-center justify-center text-muted/60 hover:text-accent transition-colors">
                          {tab.url ? (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M21 13v6h-6v-6h6zm3-12h-7v10h6v-8h-4v12h6v-6h2v-8zM17 14h2v4h-2v-4zM10 2l8 7.5-4 8v6h3l-5-9 5-9h-3z" /></svg>
                          ) : (
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5v14M5 12h14" /></svg>
                          )}
                        </div>
                      </div>
                      {tab.url ? (
                        <div className="mt-3 pt-3 border-t border border-border">
                          <div className="flex items-center gap-2 text-sm text-muted/60">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M21 13v6h-6v-6h6zm3-12h-7v10h6v-8h-4v12h6v-6h2v-8zM17 14h2v4h-2v-4zM10 2l8 7.5-4 8v6h3l-5-9 5-9h-3z" /></svg>
                            <span>Open in New Tab</span>
                          </div>
                          {tab.error ? (
                            <span className="text-xs text-red-400">Error loading</span>
                          ) : (
                            <span className="text-xs text-cyan-400">Loaded</span>
                          )}
                        </div>
                      ) : (
                        <div className="mt-3 pt-3 border-t border border-border">
                          <input
                            type="text"
                            value={tab.url || ''}
                            onChange={(e) => {
                              const updatedTabs = [...tabs]
                              updatedTabs[tabIndex].url = e.target.value
                              setTabs(updatedTabs)
                            }}
                            placeholder="Enter URL..."
                            className="w-full rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:border-accent transition-colors bg-card"
                          />
                          <button
                            onClick={() => {
                              if (tab.url) {
                                const safeUrl = tab.url.startsWith('http') ? tab.url : `https://${tab.url}`
                                window.open(safeUrl, '_blank')
                              }
                            }}
                            className="mt-2 w-full rounded-md py-2 px-3 text-sm font-medium transition-colors bg-accent text-bg hover:bg-neonPulse"
                          >
                            Open
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}