import { useEffect, useState, useMemo, useCallback } from 'react'
import { getSession, onAuthStateChange, signInWithEmail, signUpWithEmail, signInWithGoogle, signOut } from '../services/authService'

export const useAuth = () => {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getSession().then((s) => {
      if (!mounted) return
      setSession(s)
      setLoading(false)
    })
    const { data: sub } = onAuthStateChange((s) => setSession(s))
    return () => { mounted = false; sub?.subscription?.unsubscribe?.() }
  }, [])

  const user = session?.user ?? null

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
  }), [user, session, loading])

  return value
}
