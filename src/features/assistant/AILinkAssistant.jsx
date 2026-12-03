import React, { useState, useEffect } from "react"
import { useAuth } from "../../hooks/useAuth"
import { collection, addDoc, doc, getDoc, updateDoc } from "firebase/firestore"
import { auth, db } from "../../services/firebase"
import { cn } from "../../utils/class-variance-authority"

const API_KEY_STORE_PATH = "users/{uid}/api_keys"

const AILinkAssistant = () => {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [modelSelect, setModelSelect] = useState("gemini-1.5-flash")
  const [usageCount, setUsageCount] = useState(0)
  const [apiKeySettings, setApiKeySettings] = useState({
    geminiApiKey: "",
    stripeApiKey: "",
    sendgridApiKey: "",
    customApiEndpoint: ""
  })

  // Load API key settings from Firestore
  useEffect(() => {
    if (!user) return

    const fetchApiKeySettings = async () => {
      try {
        if (!apiKeySettings.geminiApiKey) { // Only fetch if empty
          const apiKeyDoc = await getDoc(doc(db, "users", user.uid, "api_keys"))
          if (apiKeyDoc.exists()) {
            const data = apiDoc.data()
            setApiKeySettings({
              geminiApiKey: data.geminiApiKey || "",
              stripeApiKey: data.stripeApiKey || "",
              sendgridApiKey: data.sendgridApiKey || "",
              customApiEndpoint: data.customApiEndpoint || ""
            })
          }
        }
      } catch (err) {
        console.error("Error loading API key settings:", err)
      }
    }

    fetchApiKeySettings()
  }, [user])

  // Save API key settings
  const saveApiKeySettings = async (newSettings) => {
    if (!user) return

    try {
      const apiKeyDoc = await getDoc(doc(db, "users", user.uid, "api_keys"))
      if (apiKeyDoc.exists()) {
        await updateDoc(apiKeyDoc.ref, newSettings)
      } else {
        await addDoc(doc(db, "users", user.uid, "api_keys"), {
          ...newSettings,
          createdAt: new Date(),
          updatedAt: new Date()
        })
      }
      setApiKeySettings(newSettings)
    } catch (err) {
      console.error("Error saving API key settings:", err)
    }
  }

  // Send message to Gemini API
  const sendToGemini = async (message) => {
    if (!user || loading) return

    // Check usage limit
    if (usageCount >= 10) {
      setMessages(prev => [...prev, {
        role: "system",
        content: `⚠️ AI usage limit reached (10 requests/day). Please upgrade or wait until tomorrow.`,
        timestamp: new Date()
      }])
      return
    }

    setLoading(true)
    setMessages(prev => [...prev, { role: "user", content: message, timestamp: new Date() }])

    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models:generateContent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: message }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      })

      const data = await response.json()

      if (data.candidates && data.candidates[0]) {
        const text = data.candidates[0].content.parts[0].text
        setMessages(prev => [...prev, {
          role: "assistant",
          content: text,
          timestamp: new Date()
        }])

        // Update usage count
        setUsageCount(prev => prev + 1)
        if (user) {
          await setDoc(doc(db, "users", user.uid), {
            aiUsageCount: prev + 1
          }, { merge: true })
        }
      } else {
        setMessages(prev => [...prev, {
          role: "system",
          content: "❌ Gemini API returned an unexpected response format.",
          timestamp: new Date()
        }])
      }
    } catch (err) {
      console.error("Gemini API error:", err)
      setMessages(prev => [...prev, {
        role: "system",
        content: `❌ Error communicating with AI: ${err.message || "Please try again later."}`,
        timestamp: new Date()
      }])
    } finally {
      setLoading(false)
      setInput("")
    }
  }

  // AI capabilities based on prompt
  const getAIPrompt = ( capability ) => {
    const prompts = {
      analyzeURL: (url) => `
Analyze this URL thoroughly for the SMARTLINK NEXUS AI platform:
URL: ${url}

Provide:
1. Summary: What does this link do?
2. Findings: Any security concerns, redirect chains, or suspicious patterns?
3. Potential Issues: Browser compatibility, SSL status, performance risks?
4. Recommendations: Better organization, tagging, or optimization suggestions?
5. Confidence Score: How confident am I in these analysis (0-100%)?
`,

      explainRedirect: (url) => `
Explain the redirect behavior for this URL:
URL: ${url}

Provide:
1. Expected redirect chain
2. Final destination
3. Any security implications
4. Recommended actions
`,

      summarizeHealth: (healthData) => `
Summarize this link health report for the user:
${JSON.stringify(healthData, null, 2)}

Provide:
1. Overall health status
2. Key findings
3. Immediate actions needed
4. Prevention recommendations
`,

      suggestOrganization: (links) => `
Suggest better link organization for these links:
${links.map(l => `- ${l.displayName}: ${l.originalURL}`).join('\n')}

Provide:
1. Recommended categories
2. Tag suggestions
3. Grouping strategies
4. Priority ordering
`,

      explainTrends: (analyticsData) => `
Explain these analytics trends for the user:
${JSON.stringify(analyticsData, null, 2)}

Provide:
1. Key insights and patterns
2. What's working well
3. Areas for improvement
4. Recommended actions
`,

      generateDescription: (url) => `
Generate a compelling description for this URL:
${url}

Provide:
1. A 2-3 sentence description
2. Relevant tags
3. Category suggestions
`,

      identifySuspicious: (url) => `
Identify suspicious patterns in this URL:
${url}

Provide:
1. Suspicious indicators detected
2. Safety assessment
3. Recommended action (allow, flag, or block)
4. Confidence level
`,

      saveApiKey: (apiKeyData) => {
        return `saveApiKey(${JSON.stringify(apiKeyData)})`
      }
    }
    return prompts[capability] ? prompts[capability] : ""
  }

  // Handle API key saving
  const handleSaveApiKey = (keyType) => {
    const prompt = getAIPrompt("saveApiKey")(apiKeySettings[keyType] || "")
    sendToGemini(prompt)
  }

  // Handle AI capability selection
  const handleAnalyzeURL = () => {
    if (!input.trim()) return
    const prompt = getAIPrompt("analyzeURL")(input)
    sendToGemini(prompt)
  }

  const handleExplainRedirect = () => {
    if (!input.trim()) return
    const prompt = getAIPrompt("explainRedirect")(input)
    sendToGemini(prompt)
  }

  const handleSummarizeHealth = () => {
    if (!input.trim()) return
    const prompt = getAIPrompt("summarizeHealth")(input)
    sendToGemini(prompt)
  }

  const handleSuggestOrganization = () => {
    if (!input.trim()) return
    const prompt = getAIPrompt("suggestOrganization")("Sample links for organization")
    sendToGemini(prompt)
  }

  const handleExplainTrends = () => {
    if (!input.trim()) return
    const prompt = getAIPrompt("explainTrends")("Sample analytics data")
    sendToGemini(prompt)
  }

  const handleGenerateDescription = () => {
    if (!input.trim()) return
    const prompt = getAIPrompt("generateDescription")(input)
    sendToGemini(prompt)
  }

  const handleIdentifySuspicious = () => {
    if (!input.trim()) return
    const prompt = getAIPoint("identifySuspicious")(input)
    sendToGemini(prompt)
  }

  // API key settings handlers
  const handleGeminiApiKey = (e) => {
    const newKey = e.target.value
    setApiKeySettings(prev => ({ ...prev, geminiApiKey: newKey }))
    if (user) saveApiKeySettings({ ...apiKeySettings, geminiApiKey: newKey })
  }

  const handleStripeApiKey = (e) => {
    const newKey = e.target.value
    setApiKeySettings(prev => ({ ...prev, stripeApiKey: newKey }))
    if (user) saveApiKeySettings({ ...apiKeySettings, stripeApiKey: newKey })
  }

  const handleSendgridApiKey = (e) => {
    const newKey = e.target.value
    setApiKeySettings(prev => ({ ...prev, sendgridApiKey: newKey }))
    if (user) saveApiKeySettings({ ...apiKeySettings, sendgridApiKey: newKey })
  }

  const handleCustomApiEndpoint = (e) => {
    const newEndpoint = e.target.value
    setApiKeySettings(prev => ({ ...prev, customApiEndpoint: newEndpoint }))
    if (user) saveApiKeySettings({ ...apiKeySettings, customApiEndpoint: newEndpoint })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      {/* Header */}
      <header className="border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center">
              <svg className="w-5 h-5 text-bg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 3v18h18V3H3zm14.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75-5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zm6.75 5.25a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z" />
              </svg>
            </div>
            <span className="text-xl font-semibold tracking-wide">AI Link Assistant</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                onChange={(e) => setModelSelect(e.target.value)}
                className="rounded-md border border-border px-3 py-2 text-sm focus:outline-none focus:border-accent bg-card"
              >
                <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
              </select>
              <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-muted/60" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7.28 12l4.368 4.368c.64.64 1.678.64 2.313 0l1.527-1.528a.75.75 0 0 1 1.06-1.06l-1.527 1.527c-.28.279-.33.7-.33 1.065 0 .318.123.6.33.835l3.687 3.688c.21.21.517.21.726 0l3.658-3.658c.21-.21.21-.516 0-.726L10.83 7.32a.75.75 0 1 1 1.06-1.06l-1.528 1.527a.75.75 0 0 1-.33.835l-3.688 3.688a.75.75 0 0 1-1.065.33H7.28z" />
              </svg>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted hover:text-text hover:bg-border transition-colors">
              <span className="text-xs text-muted/60">Usage: {usageCount}/10</span>
            </div>

            <button
              onClick={() => setInput("")}
              className="sm:hidden p-2 rounded-md text-muted hover:text-text hover:bg-border transition-colors"
              aria-label="Clear input"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 7l-6.59-6.59A2 2 0 0 0 5 5v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2v-7.07l-5.41-5.41A2 2 0 0 0 19 7zM14 2V6h2v12h-2z" />
                <path d="M14 2V6h2v12h-2z" />
              </path>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Chat Interface */}
      <main className="p-6">
        {messages.length === 0 && (
          <div className="min-h-[400px] flex flex-col items-center justify-center text-muted/60 text-sm">
            <p>Welcome to the AI Link Assistant!</p>
            <p className="mt-2">I can help you:</p>
            <ul className="list-disc list-inside space-y-1 text-muted/60 text-sm">
              <li>Analyze URLs for security and performance</li>
              <li>Explain redirect behavior</li>
              <li>Summarize link health reports</li>
              <li>Suggest better link organization</li>
              <li>Explain analytics trends</li>
              <li>Generate descriptions and tags</li>
              <li>Identify suspicious URL patterns</li>
              <li>Explain browser compatibility issues</li>
            </ul>
          </div>
        )}

        {/* Messages */}
        <div className="space-y-4 max-h-[500px] overflow-y-auto pb-4">
          {messages.length > 0 && (
            messages.map((msg, index) => (
              <div key={index} className="p-4 rounded-xl ${
                msg.role === "user" ? "bg-gradient-to-br from-accent to-neonPulse text-bg" : "bg-card border-border"
              }">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg flex-shrink-0 flex-col">
                    {msg.role === "user" ? (
                      <svg className="w-3 h-3 text-bg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    ) : (
                      <svg className="w-3 h-3 text-card" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L2 7l10 5 5-10-10-5L12 2zm0 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" />
                      </svg>
                    )}
                    <span className="text-captionXS font-medium {msg.role === "user" ? "text-bg" : "text-muted/60"}">
                      {msg.role === "user" ? "You" : "AI"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-relaxed {msg.role === "user" ? "text-bg" : "text-text"}">
                      {msg.content}
                    </p>
                    {msg.timestamp && (
                      <p className="text-captionXS text-muted/60 mt-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Input Area */}
        <div className="pt-4 border-t border-border flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && sendToGemini(input)}
              placeholder="Ask AI about a URL or link issue..."
              className={`w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors ${loading ? 'bg-card' : ''} resize-none min-h-[44px] max-h-[120px]`}
              aria-label="AI assistant input"
              disabled={loading}
            />
            {loading && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted/60 text-xs">
                Thinking...
              </span>
            )}
          </div>

          <button
            onClick={() => sendToGemini(input)}
            disabled={!input.trim() || loading}
            className="flex-shrink-0 rounded-md py-3 px-4 text-base font-medium transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : 'bg-gradient-to-r from-accent to-neonPulse text-bg hover:bg-neonPulse'}"
            aria-label="Send to AI"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>

        {/* Quick Actions */}
        <div className="pt-4 text-xs text-muted/60">
          AI is thinking...
        </div>
      </main>
    </div>
  )
}

export default AILinkAssistant