import React, { useState } from "react"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, onAuthStateChanged } from "firebase/auth"
import { doc, setDoc } from "firebase/firestore"
import { auth, db } from "../services/firebase"

const AuthModal = ({ mode = "login", onComplete }) => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [verifying, setVerifying] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setVerifying(true)

    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password)
      } else if (mode === "register") {
        if (!name.trim()) {
          setError("Display name is required")
          setVerifying(false)
          return
        }
        const userCred = await createUserWithEmailAndPassword(auth, email, password)

        // Create user document in Firestore
        await setDoc(doc(db, "users", userCred.user.uid), {
          displayName: name,
          email: email,
          photoURL: userCred.user.photoURL,
          createdAt: new Date(),
          lastLoginAt: new Date(),
          subscriptionPlan: "FREE",
          accountStatus: "active",
          preferences: {},
        })

        await sendEmailVerification(userCred.user)
      } else if (mode === "reset") {
        await sendPasswordResetEmail(auth, email)
        setError("Password reset email sent. Please check your inbox.")
        setTimeout(() => onComplete && onComplete(), 3000)
        setVerifying(false)
        return
      }

      setVerifying(false)
      onComplete && onComplete()
    } catch (err) {
      console.error(err)
      setError(err.message || "Something went wrong. Please try again.")
      setVerifying(false)
    }
  }

  // Auto-hide if user is already logged in
  useEffect(() => {
    const checkAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setVerifying(false)
        onComplete && onComplete()
      }
    })
    return () => checkAuth()
  }, [onComplete])

  return (
    <div className="min-h-screen bg-gradient-to-b from-bg via-card to-bg">
      <div className="max-w-md mx-auto py-12 px-6">
        <div className="glass rounded-2xl p-8 max-w-md mx-auto border-border">
          <div className="text-center mb-8">
            <div className={mode === "login" ? "w-12 h-12 rounded-lg bg-gradient-to-br from-accent to-neonPulse flex items-center justify-center mb-4" : "w-12 h-12 rounded-lg bg-gradient-to-br from-cyan to-teal flex items-center justify-center mb-4"}>
              <svg className={mode === "login" ? "w-5 h-5 text-bg" : "w-5 h-5 text-bg"} viewBox="0 0 24 24" fill="currentColor">
                {mode === "login"
                  ? `<path d="M9 16a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H9zm19 3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v4zM7 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H7z"/>`: `<path d="M2 4.303L12 14.35l1-1.35L4.707 18.3a1 1 0 0 1-1.414-1.414L9 15.173V5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v10a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-3.5l4.293-5.647a1 1 0 0 1 .707-.303zM1 2.703l1 1.35L3.793 5.604a1 1 0 0 1 .707-.303l2.596 3.396L23 3.906l-1-1.35L13.293 2.104a1 1 0 0 1-.707.303z"/`}
              </svg>
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-2">
              {mode === "login" ? "Sign In" : "Create Account"}
            </h2>
            <p className="text-muted/60 text-sm">{mode === "login" ? "Welcome back" : "Join the community"}</p>
          </div>

          {error && (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-4 mb-6 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2 text-text">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors ${showPassword ? 'bg-card' : ''}`}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2 text-text">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors ${showPassword ? 'bg-card' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted/60 hover:text-accent transition-colors"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2 text-text">
                  Display Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className={`w-full rounded-md border border-border px-4 py-3 focus:outline-none focus:border-accent transition-colors bg-card`}
                />
              </div>
            )}

            <button
              type="submit"
              className={`w-full rounded-md py-3 px-4 text-base font-medium transition-colors ${mode === "login" ? 'bg-accent text-bg hover:bg-neonPulse' : 'bg-gradient-to-r from-accent to-neonPulse text-bg hover:opacity-90'}`}
            >
              {mode === "login" ? "Sign In" : "Get Started"}
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-muted/60">
            {mode === "login" && (
              <p>
                Don't have an account?{" "}
                <a href="#" onClick={() => {/* toggle mode */}}
                  className="underline hover:text-accent transition-colors"
                >
                  Create Account
                </a>
              </p>
            )}
            {mode !== "login" && (
              <p>
                Already have an account?{" "}
                <a href="#" onClick={() => {/* toggle mode */}}
                  className="underline hover:text-accent transition-colors"
                >
                  Sign In
                </a>
              </p>
            )}
          </div>

          {mode === "reset" && (
            <p className="mt-6 text-center text-sm text-muted/60">
              Forgot your password?{" "}
              <a href="#" onClick={() => {/* Handle forgot */}}
                className="underline hover-text-accent transition-colors"
              >
                Reset
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default AuthModal