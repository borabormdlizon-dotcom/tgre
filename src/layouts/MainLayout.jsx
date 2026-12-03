import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../services/firebase'
import {
  Home, LayoutGrid, Link as LinkIcon, BarChart3, ShieldCheck, Clock, Sparkles,
  Lock, Database, Settings, User, Menu, X
} from 'lucide-react'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: Home },
  { path: '/workspace', label: 'Workspace', icon: LayoutGrid },
  { path: '/links', label: 'Link Manager', icon: LinkIcon },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/monitoring', label: 'Health Monitor', icon: ShieldCheck },
  { path: '/automation', label: 'Automation', icon: Clock },
  { path: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { path: '/security', label: 'Security', icon: Lock },
  { path: '/backup', label: 'Cloud Backup', icon: Database },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/profile', label: 'Profile', icon: User },
]

export default function MainLayout({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await signOut(auth)
      window.location.href = '/login'
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-card border border-border"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-16 left-0 bottom-0 w-56 bg-card border-r border-border z-40
        transform transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 overflow-y-auto
      `}>
        <nav className="py-4 px-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium mb-1
                  transition-colors
                  ${isActive
                    ? 'bg-accent/20 text-accent'
                    : 'text-muted/70 hover:text-text hover:bg-border'
                  }
                `}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            )
          })}

          <div className="mt-6 pt-6 border-t border-border">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4m10 10l-4-4m4 4l-4 4m4-4V3" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <main className="lg:pl-56 pt-16 min-h-screen">
        {children || <Outlet />}
      </main>
    </div>
  )
}