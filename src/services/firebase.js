import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getAnalytics } from "firebase/analytics"
import { getPerformance } from "firebase/performance"

// Firebase configuration - read from environment variables (Vite exposes VITE_* prefixed vars)
// If not set, falls back to placeholder values that must be configured in Netlify env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDmQMWhz4QSggm6zX_cKnAoEKoIUy81PEo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "hidsa-a7ca2.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "hidsa-a7ca2",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "hidsa-a7ca2.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "429162665476",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:429162665476:web:df145d291f8f911551c751",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || ""
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const firestore = getFirestore(app)
const analytics = getAnalytics(app)
const performance = getPerformance(app)

export { app, auth, firestore, analytics, performance }

export const formatTimestamp = (timestamp) => {
  if (!timestamp) return "Never"
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleDateString()
  }
  return String(timestamp)
}