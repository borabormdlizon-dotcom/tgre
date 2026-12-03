import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../../services/firebase'

const DEFAULT_APIS = {
  geminiApiKey: '',
  stripePublicKey: '',
  sendgridApiKey: '',
  customEndpoint: '',
}

export default function SettingsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // General settings
  const [displayName, setDisplayName] = useState('')
  const [timezone, setTimezone] = useState('UTC')
  const [language, setLanguage] = useState('English')

  // Appearance settings
  const [theme, setTheme] = useState('dark')
  const [accentColor, setAccentColor] = useState('#a855f7')
  const [compactMode, setCompactMode] = useState(false)
  const [animations, setAnimations] = useState(true)

  // Notification settings
  const [linkFailureAlerts, setLinkFailureAlerts] = useState(true)
  const [securityAlerts, setSecurityAlerts] = useState(true)
  const [backupAlerts, setBackupAlerts] = useState(true)
  const [weeklyReports, setWeeklyReports] = useState(false)

  // AI settings
  const [enableAI, setEnableAI] = useState(true)
  const [modelSelection, setModelSelection] = useState('Gemini 1.5 Flash')
  const [usageLimits, setUsageLimits] = useState(10)

  // API Keys
  const [apiKeys, setApiKeys] = useState({ ...DEFAULT_APIS })
  const [showApiKeys, setShowApiKeys] = useState(false)
  const [apiKeyInput, setApiKeyInput] = useState({ ...DEFAULT_APIS })

  // Load settings from Firestore
  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    const fetchSettings = async () => {
      try {
        const ref = doc(db, 'users', user.uid)
        const snap = await getDoc(ref)

        if (snap.exists()) {
          const data = snap.data()

          // General
          setDisplayName(data.displayName || user.displayName || '')
          setTimezone(data.timezone || 'UTC')
          setLanguage(data.language || 'English')

          // Appearance
          setTheme(data.theme || 'dark')
          setAccentColor(data.accentColor || '#a855f7')
          setCompactMode(data.compactMode || false)
          setAnimations(data.animations !== false)

          // Notifications
          setLinkFailureAlerts(data.linkFailureAlerts !== false)
          setSecurityAlerts(data.securityAlerts !== false)
          setBackupAlerts(data.backupAlerts !== false)
          setWeeklyReports(data.weeklyReports || false)

          // AI
          setEnableAI(data.enableAI !== false)
          setModelSelection(data.modelSelection || 'Gemini 1.5 Flash')
          setUsageLimits(data.usageLimits || 10)

          // API Keys
          if (data.apiKeys) {
            setApiKeys(data.apiKeys)
            setApiKeyInput(data.apiKeys)
            setShowApiKeys(!!data.apiKeys.geminiApiKey)
          }
        } else {
          // Create default document
          await setDoc(ref, {
            displayName: user.displayName || user.email?.split('@')[0] || '',
            email: user.email,
            photoURL: user.photoURL,
            createdAt: new Date(),
            lastLoginAt: new Date(),
            subscriptionPlan: 'FREE',
            accountStatus: 'active',
            preferences: {},
            generalSettings: {
              displayName: user.displayName || user.email?.split('@')[0] || '',
              timezone: 'UTC',
              language: 'English',
            },
            appearanceSettings: {
              theme: 'dark',
              accentColor: '#a855f7',
              compactMode: false,
              animations: true,
            },
            notificationSettings: {
              linkFailureAlerts: true,
              securityAlerts: true,
              backupAlerts: true,
              weeklyReports: false,
            },
            aiSettings: {
              enableAI: true,
              modelSelection: 'Gemini 1.5 Flash',
              usageLimits: 10,
            },
          })
        }
      } catch (err) {
        console.error('Error loading settings:', err)
        setErrorMsg(err.message || 'Failed to load settings')
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [user])

  // Save all settings
  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      const updates = {
        displayName,
        timezone,
        language,
        theme,
        accentColor,
        compactMode,
        animations,
        linkFailureAlerts,
        securityAlerts,
        backupAlerts,
        weeklyReports,
        enableAI,
        modelSelection,
        usageLimits,
        apiKeys: showApiKeys ? { ...apiKeyInput } : undefined,
      }

      await setDoc(doc(db, 'users', user.uid), updates, { merge: true })
      setSuccessMsg('Settings saved successfully!')
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      console.error('Error saving settings:', err)
      setErrorMsg(err.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  // Handle API key input change
  const handleApiKeyChange = (key, value) => {
    setApiKeyInput(prev => ({ ...prev, [key]: value }))
  }

  // Toggle API keys visibility
  const toggleApiKeys = () => {
    setShowApiKeys(!showApiKeys)
  }

  // Export settings as JSON
  const exportSettings = () => {
    const settings = {
      general: { displayName, timezone, language },
      appearance: { theme, accentColor, compactMode, animations },
      notifications: { linkFailureAlerts, securityAlerts, backupAlerts, weeklyReports },
      ai: { enableAI, modelSelection, usageLimits },
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `smartlink-settings-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass rounded-2xl p-8 text-center border border-border">
          <h3 className="text-xl font-medium mb-2">Loading Settings...</h3>
          <p className="text-muted/60">Please wait while we load your preferences.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <span className="text-xl font-semibold tracking-wide">Settings</span>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-md text-sm font-medium text-bg bg-accent hover:bg-neonPulse transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save All'}
          </button>
        </div>
      </header>

      <main className="py-6">
        {successMsg && (
          <div className="max-w-4xl mx-auto px-6 mb-4 p-4 rounded-xl bg-green-500/20 border border-green-500/20 text-green-400">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="max-w-4xl mx-auto px-6 mb-4 p-4 rounded-xl bg-red-500/20 border border-red-500/20 text-red-400">
            {errorMsg}
          </div>
        )}

        {/* General Settings */}
        <section className="mb-8 max-w-4xl mx-auto px-6">
          <h2 className="text-lg font-medium mb-4">General</h2>
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="divide-y divide-border">
              <SettingRow label="Display Name" description="Your name across the platform">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-48 rounded-md border border-border px-3 py-1.5 focus:outline-none focus:border-accent bg-card"
                />
              </SettingRow>
              <SettingRow label="Timezone" description="Used for scheduling and time display">
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="rounded-md border border-border px-3 py-1.5 focus:outline-none focus:border-accent bg-card"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                  <option value="Europe/London">London</option>
                  <option value="Asia/Tokyo">Tokyo</option>
                </select>
              </SettingRow>
              <SettingRow label="Language" description="Interface language">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-md border border-border px-3 py-1.5 focus:outline-none focus:border-accent bg-card"
                >
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                  <option>Japanese</option>
                  <option>Chinese</option>
                </select>
              </SettingRow>
            </div>
          </div>
        </section>

        {/* Appearance Settings */}
        <section className="mb-8 max-w-4xl mx-auto px-6">
          <h2 className="text-lg font-medium mb-4">Appearance</h2>
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="divide-y divide-border">
              <SettingRow label="Theme" description="Dark or light mode">
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  className="rounded-md border border-border px-3 py-1.5 focus:outline-none focus:border-accent bg-card"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="system">System Default</option>
                </select>
              </SettingRow>
              <SettingRow label="Accent Color" description="Primary color for buttons and highlights">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-10 h-8 rounded cursor-pointer"
                  />
                  <span className="text-xs text-muted/60">{accentColor}</span>
                </div>
              </SettingRow>
              <SettingRow label="Compact Mode" description="Reduce spacing for more content per screen">
                <Toggle checked={compactMode} onChange={setCompactMode} />
              </SettingRow>
              <SettingRow label="Animations" description="Enable or disable motion effects">
                <Toggle checked={animations} onChange={setAnimations} />
              </SettingRow>
            </div>
          </div>
        </section>

        {/* Notification Settings */}
        <section className="mb-8 max-w-4xl mx-auto px-6">
          <h2 className="text-lg font-medium mb-4">Notifications</h2>
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="divide-y divide-border">
              <SettingRow label="Link Failure Alerts" description="Get notified when links become unavailable">
                <Toggle checked={linkFailureAlerts} onChange={setLinkFailureAlerts} />
              </SettingRow>
              <SettingRow label="Security Alerts" description="Alerts for suspicious login attempts">
                <Toggle checked={securityAlerts} onChange={setSecurityAlerts} />
              </SettingRow>
              <SettingRow label="Backup Alerts" description="Notifications for backup completion">
                <Toggle checked={backupAlerts} onChange={setBackupAlerts} />
              </SettingRow>
              <SettingRow label="Weekly Reports" description="Summary of link performance each week">
                <Toggle checked={weeklyReports} onChange={setWeeklyReports} />
              </SettingRow>
            </div>
          </div>
        </section>

        {/* AI Settings */}
        <section className="mb-8 max-w-4xl mx-auto px-6">
          <h2 className="text-lg font-medium mb-4">AI Settings</h2>
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="divide-y divide-border">
              <SettingRow label="Enable AI Assistant" description="Enable AI-powered insights">
                <Toggle checked={enableAI} onChange={setEnableAI} />
              </SettingRow>
              <SettingRow label="Model Selection" description="Choose which AI model to use">
                <select
                  value={modelSelection}
                  onChange={(e) => setModelSelection(e.target.value)}
                  className="rounded-md border border-border px-3 py-1.5 focus:outline-none focus:border-accent bg-card"
                >
                  <option>Gemini 1.5 Flash</option>
                  <option>Gemini 1.5 Pro</option>
                  <option>Gemini 2.0</option>
                </select>
              </SettingRow>
              <SettingRow label="Daily Usage Limit" description="Max AI requests per day">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={usageLimits}
                  onChange={(e) => setUsageLimits(parseInt(e.target.value))}
                  className="w-20 rounded-md border border-border px-3 py-1.5 focus:outline-none focus:border-accent bg-card"
                />
              </SettingRow>
              <SettingRow label="API Keys" description="Manage API keys for external services">
                <div className="space-y-2">
                  <button
                    onClick={toggleApiKeys}
                    className="px-3 py-1.5 rounded-md text-sm font-medium bg-border hover:bg-accent/20 transition-colors"
                  >
                    {showApiKeys ? 'Hide API Keys' : 'Show API Keys'}
                  </button>
                  {showApiKeys && (
                    <div className="pt-2 space-y-2 pl-4">
                      <div>
                        <label className="block text-xs text-muted/60 mb-1">Gemini API Key</label>
                        <input
                          type="password"
                          value={apiKeyInput.geminiApiKey}
                          onChange={(e) => handleApiKeyChange('geminiApiKey', e.target.value)}
                          placeholder="AIzaSy..."
                          className="w-full rounded-md border border-border px-3 py-1.5 text-sm focus:outline-none focus:border-accent bg-card"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted/60 mb-1">Stripe Public Key</label>
                        <input
                          type="password"
                          value={apiKeyInput.stripePublicKey}
                          onChange={(e) => handleApiKeyChange('stripePublicKey', e.target.value)}
                          placeholder="pk_live..."
                          className="w-full rounded-md border border-border px-3 py-1.5 text-sm focus:outline-none focus:border-accent bg-card"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted/60 mb-1">SendGrid API Key</label>
                        <input
                          type="password"
                          value={apiKeyInput.sendgridApiKey}
                          onChange={(e) => handleApiKeyChange('sendgridApiKey', e.target.value)}
                          placeholder="SG..."
                          className="w-full rounded-md border border-border px-3 py-1.5 text-sm focus:outline-none focus:border-accent bg-card"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-muted/60 mb-1">Custom API Endpoint</label>
                        <input
                          type="text"
                          value={apiKeyInput.customEndpoint}
                          onChange={(e) => handleApiKeyChange('customEndpoint', e.target.value)}
                          placeholder="https://api.example.com"
                          className="w-full rounded-md border border-border px-3 py-1.5 text-sm focus:outline-none focus:border-accent bg-card"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </SettingRow>
            </div>
          </div>
        </section>

        {/* Privacy & Security */}
        <section className="mb-8 max-w-4xl mx-auto px-6">
          <h2 className="text-lg font-medium mb-4">Privacy & Security</h2>
          <div className="rounded-2xl bg-card border border-border p-4">
            <div className="space-y-3">
              <button
                onClick={exportSettings}
                className="w-full rounded-md py-2 px-4 text-sm font-medium bg-accent text-bg hover:bg-neonPulse transition-colors"
              >
                Export Settings
              </button>
              <button
                onClick={() => alert('Account deletion will be implemented with proper security verification')}
                className="w-full rounded-md py-2 px-4 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors border border-red-500/20"
              >
                Delete Account
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

// Reusable components
function SettingRow({ label, description, children }) {
  return (
    <div className="p-4 flex items-center justify-between">
      <div>
        <p className="font-medium text-text">{label}</p>
        <p className="text-sm text-muted/60">{description}</p>
      </div>
      {children}
    </div>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-border'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-bg transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )
}