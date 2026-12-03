import React from 'react'

export default function LandingPage() {
  return (
    <div className="min-h-screen gradient-bg">
      <nav className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z"/></svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">SMARTLINK</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="/register" className="px-4 py-2 rounded-md text-sm font-medium text-muted hover:text-text transition-colors">Get Started</a>
            <a href="/dashboard" className="px-4 py-2 rounded-md text-sm font-medium text-accent hover:bg-accent/10 transition-colors">Explore Dashboard</a>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-white">
          Your Smart Link Management Ecosystem
        </h1>
        <p className="text-lg md:text-xl text-muted/60 max-w-2xl mx-auto mb-10 leading-relaxed">
          Manage, monitor, analyze, and optimize your links with an intelligent control center.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="/register" className="px-8 py-3 rounded-full font-medium text-white bg-gradient-to-r from-accent to-neonPulse hover:opacity-90 transition-all">Get Started</a>
          <a href="/login" className="px-8 py-3 rounded-full font-medium text-white border border-border bg-card hover:bg-card/80 transition-all">Explore Dashboard</a>
        </div>
      </main>

      <section className="py-24 border-t border-border">
        <h2 className="text-3xl font-bold mb-10 text-center text-white">Key Features</h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-7xl mx-auto px-6">
          <div className="glass rounded-2xl p-6 text-left">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z"/></svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Smart Link Manager</h3>
            <p className="text-muted/60 text-sm">Add, edit, and organize all your links with categorization, tagging, and search.</p>
          </div>
          <div className="glass rounded-2xl p-6 text-left">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan to-teal flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7v6l4 3-4 3v-6l-4-3 4-3zM12 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Analytics Center</h3>
            <p className="text-muted/60 text-sm">Track link performance with detailed analytics and insights.</p>
          </div>
          <div className="glass rounded-2xl p-6 text-left">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 5-10-10-5L12 2zm0 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/></svg>
            </div>
            <h3 className="text-lg font-medium mb-2">Security Center</h3>
            <p className="text-muted/60 text-sm">Monitor account security, session management, and URL safety.</p>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-border text-center text-muted/60 text-sm px-6">
        2026 SMARTLINK NEXUS AI. All rights reserved.
      </footer>
    </div>
  )
}