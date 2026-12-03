import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { onAuthStateChanged, signOut } from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { auth, db } from "../services/firebase"

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userRef = doc(db, "users", user.uid)
        const userSnap = await getDoc(userRef)

        setUser({
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          lastLoginAt: user.metadata.lastLoginAt,
        })

        // Update last login if user document exists or create it
        if (userSnap.exists()) {
          await setDoc(userRef, {
            displayName: user.displayName || user.uid,
            email: user.email,
            photoURL: user.photoURL,
            createdAt: userSnap.data().createdAt,
            lastLoginAt: new Date(),
            subscriptionPlan: userSnap.data().subscriptionPlan || "FREE",
            accountStatus: userSnap.data().accountStatus || "active",
            preferences: userSnap.data().preferences || {},
          }, { merge: true })
        } else {
          await setDoc(userRef, {
            displayName: user.displayName || user.uid,
            email: user.email,
            photoURL: user.photoURL,
            createdAt: new Date(),
            lastLoginAt: new Date(),
            subscriptionPlan: "FREE",
            accountStatus: "active",
            preferences: {},
          })
        }
      } else {
        setUser(null)
        navigate("/login", { replace: true })
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [navigate])

  return { user, loading }
}