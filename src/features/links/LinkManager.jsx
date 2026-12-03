import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore'
import { auth, db } from '../../services/firebase'

export default function LinkManager() {
  const { user } = useAuth()
  const [links, setLinks] = useState([])
  const [newLink, setNewLink] = useState({ url: '', name: '', description: '', category: 'Uncategorized', tags: [] })
  const [editingLink, setEditingLink] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    if (!user) return

    const fetchLinks = async () => {
      try {
        const linksRef = collection(db, 'users', user.uid, 'links')
        const linksSnap = await getDocs(linksRef)

        const linksData = linksSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))

        let filtered = linksData
        if (selectedCategory !== 'all') {
          filtered = filtered.filter(l => l.category === selectedCategory)
        }

        if (searchTerm) {
          const term = searchTerm.toLowerCase()
          filtered = filtered.filter(l =>
            (l.displayName && l.displayName.toLowerCase().includes(term)) ||
            (l.description && l.description.toLowerCase().includes(term)) ||
            (l.tags && l.tags.some(t => t.toLowerCase().includes(term))) ||
            (l.originalURL && l.originalURL.toLowerCase().includes(term))
          )
        }

        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        setLinks(filtered)
      } catch (err) {
        console.error('Error fetching links:', err)
      }
    }

    fetchLinks()
  }, [user, searchTerm, selectedCategory])

  const handleAddLink = async (e) => {
    e.preventDefault()
    const url = newLink.url.trim()
    if (!url) {
      alert('Please enter a URL')
      return
    }

    try {
      const parsedUrl = new URL(url)
      if (!parsedUrl.protocol.startsWith('http')) {
        alert('Only HTTPS and HTTP URLs are permitted')
        return
      }

      const linkData = {
        originalURL: url,
        displayName: newLink.name || parsedUrl.hostname,
        description: newLink.description,
        category: newLink.category,
        tags: newLink.tags,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'healthy',
        ownerId: user.uid
      }

      await addDoc(collection(db, 'users', user.uid, 'links'), linkData)
      setNewLink({ url: '', name: '', description: '', category: 'Uncategorized', tags: [] })
    } catch (err) {
      console.error('Error adding link:', err)
      alert('Invalid URL or error adding link')
    }
  }

  const handleEditLink = async (e, linkId) => {
    e.preventDefault()
    const linkToEdit = links.find(l => l.id === linkId)
    if (!linkToEdit) return

    try {
      const parsedUrl = new URL(linkToEdit.originalURL)
      if (!parsedUrl.protocol.startsWith('http')) {
        alert('Only HTTPS and HTTP URLs are permitted')
        return
      }

      await updateDoc(doc(db, 'users', user.uid, 'links', linkId), {
        displayName: newLink.name || linkToEdit.displayName,
        description: newLink.description || linkToEdit.description,
        category: newLink.category || linkToEdit.category,
        tags: newLink.tags || linkToEdit.tags,
        updatedAt: new Date()
      })

      setEditingLink(null)
      setNewLink({ url: linkToEdit.originalURL, name: linkToEdit.displayName, description: linkToEdit.description, category: linkToEdit.category, tags: linkToEdit.tags })
    } catch (err) {
      console.error('Error editing link:', err)
      alert('Error editing link')
    }
  }

  const handleDeleteLink = async (linkId) => {
    if (!confirm('Are you sure you want to delete this link?')) return
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'links', linkId))
    } catch (err) {
      console.error('Error deleting link:', err)
      alert('Error deleting link')
    }
  }

  const categories = [...new Set(links.map(l => l.category))].sort()

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z" /></svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">Link Manager</span>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => window.location.href = '/dashboard'} className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-muted hover:text-text hover:bg-border transition-colors">
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <section className="px-6 py-4 border-b border-border">
        <div className="max-w-2xl mx-auto">
          <div className="rounded-2xl bg-card border border p-6">
            <h3 className="text-lg font-medium mb-4">Add New Smart Link</h3>
            <form onSubmit={handleAddLink} className="space-y-4">
              <div>
                <label htmlFor="url" className="block text-sm font-medium mb-2 text-text">
                  URL
                </label>
                <input
                  type="url"
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  required
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2 text-text">
                  Display Name
                </label>
                <input
                  type="text"
                  value={newLink.name}
                  onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                  placeholder="e.g., Google Analytics"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-2 text-text">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newLink.description}
                  onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                  placeholder="Brief description of this link"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium mb-2 text-text">
                  Category
                </label>
                <select
                  value={newLink.category}
                  onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                >
                  <option value="Uncategorized">Uncategorized</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Development">Development</option>
                  <option value="Personal">Personal</option>
                  <option value="Testing">Testing</option>
                </select>
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium mb-2 text-text">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={newLink.tags.join(', ')}
                  onChange={(e) => setNewLink({ ...newLink, tags: e.target.value.split(',').map(t => t.trim()).filter(t => t) })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                  placeholder="analytics, tracking, redirect"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-md py-3 px-4 text-base font-medium transition-colors bg-gradient-to-r from-accent to-neonPulse text-bg hover:opacity-90"
              >
                Add Link
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-4">
            <select
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-md border border-border px-4 py-2 focus:outline-none focus:border-accent bg-card text-sm"
            >
              <option value="all">All Links ({links.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({links.filter(l => l.category === cat).length})
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted/60" viewBox="0 0 24 24" fill="currentColor"><path d="M21.5 18.5c-.3.3-.6.5-1 .5s-.7-.2-1-.5l-4.5-4.5a.75.75 0 0 0-1.06 0l-1.95 1.95c-.4.4-.7.7-1 .7s-.6-.3-.9-.5l-1.5-4.5a.75.75 0 0 0-.63-.37.75.75 0 0 0-.18-.18l1.5-1.5a.75.75 0 0 0-.12-.35 3.75 3.75 0 0 0-.46-.38 3.75 3.75 0 0 0-.3-.5c0-.69.55-1.25 1.25-1.25h4.5a.75.75 0 0 1 .68.48l4.38 4.38c.3.3.5.5.75.5s.45-.2.5-.5zM9.5 10c.83 0 1.5.67 1.5 1.5S10.33 13 9.5 13 8 12.33 8 11.5 8.83 10 9.5 10zM12 6a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /></svg>
              <input
                type="text"
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search links..."
                className="w-full rounded-md border border-border px-4 py-3 pl-8 focus:outline-none focus:border-accent transition-colors bg-card text-sm"
              />
            </div>
          </div>

          {links.length === 0 && (
            <div className="min-h-[400px] flex items-center justify-center text-muted/60 text-sm">
              No links found. Add your first smart link above.
            </div>
          )}

          <table className="w-full min-w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted p-3">Link</th>
                <th className="text-left text-xs font-medium text-muted p-3">Category</th>
                <th className="text-left text-xs font-medium text-muted p-3">Status</th>
                <th className="text-left text-xs font-medium text-muted p-3">Tags</th>
                <th className="text-left text-xs font-medium text-muted p-3">Created</th>
                <th className="text-left text-xs font-medium text-muted p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {links.map((link) => (
                <tr key={link.id} className="border-b border-border hover:bg-card/50 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center text-xs font-medium text-bg">
                        {link.displayName?.substring(0, 2) || 'L'}
                      </span>
                      <span className="font-medium truncate">{link.displayName || 'Untitled'}</span>
                    </div>
                  </td>
                  <td className="p-3 text-muted/60 text-xs">{link.category || 'Uncategorized'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${link.status === 'healthy' ? 'bg-green-100 text-green-800' : link.status === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {link.status || 'unknown'}
                    </span>
                  </td>
                  <td className="p-3 text-muted/60 text-xs">
                    {link.tags && link.tags.length > 0 ? link.tags.join(', ') : '—'}
                  </td>
                  <td className="p-3 text-muted/60 text-xs">
                    {link.createdAt ? new Date(link.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingLink(link.id)}
                        className="text-xs text-accent hover:text-neonPulse transition-colors"
                        title="Edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLink(link.id)}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                        title="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {editingLink && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-zxl z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl bg-card border border p-8 max-w-md w-full transform scale-95 opacity-100 transition-all duration-300">
            <h3 className="text-lg font-medium mb-4">Edit Link</h3>
            <form onSubmit={(e) => handleEditLink(e, editingLink)} className="space-y-4">
              <input type="hidden" value={editingLink} onChange={(e) => setEditingLink(e.target.value)} />
              <div>
                <label htmlFor="url" className="block text-sm font-medium mb-2 text-text">
                  URL
                </label>
                <input
                  type="url"
                  value={links.find(l => l.id === editingLink)?.originalURL || ''}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  required
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2 text-text">
                  Display Name
                </label>
                <input
                  type="text"
                  value={links.find(l => l.id === editingLink)?.displayName || ''}
                  onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-2 text-text">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={links.find(l => l.id === editingLink)?.description || ''}
                  onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium mb-2 text-text">
                  Category
                </label>
                <select
                  value={links.find(l => l.id === editingLink)?.category || 'Uncategorized'}
                  onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                >
                  <option value="Uncategorized">Uncategorized</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Development">Development</option>
                  <option value="Personal">Personal</option>
                  <option value="Testing">Testing</option>
                </select>
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium mb-2 text-text">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={links.find(l => l.id === editingLink)?.tags?.join(', ') || ''}
                  onChange={(e) => setNewLink({ ...newLink, tags: e.target.value.split(',').map(t => t.trim()).filter(t => t) })}
                  className="w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card"
                  placeholder="analytics, tracking"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 rounded-md py-2 px-4 text-base font-medium transition-colors bg-gradient-to-r from-accent to-neonPulse text-bg hover:opacity-90"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingLink(null)}
                  className="flex-1 rounded-md py-2 px-4 text-base font-medium transition-colors bg-card border border-border hover:bg-border"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}