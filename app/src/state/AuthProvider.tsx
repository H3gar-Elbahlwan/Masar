import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { AuthContext, type AuthValue } from './authContext'

type U = AuthValue['user']

/** Mirrors the Supabase session. Without keys it stays signed out and the app still works. */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabase)
  const [user, setUser] = useState<U>(null)
  const [name, setName] = useState<{ uid: string; value: string } | null>(null)

  useEffect(() => {
    if (!supabase) return
    const toUser = (u: { id: string; email?: string | null } | null | undefined): U => (u ? { id: u.id, email: u.email ?? null } : null)
    supabase.auth.getSession().then(({ data }) => {
      setUser(toUser(data.session?.user))
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(toUser(session?.user)))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = user?.id ?? null
  useEffect(() => {
    if (!supabase || !uid) return
    let live = true
    supabase
      .from('profiles')
      .select('display_name')
      .eq('id', uid)
      .maybeSingle()
      .then(({ data }) => {
        if (live) setName({ uid, value: typeof data?.display_name === 'string' ? data.display_name : '' })
      })
    return () => {
      live = false
    }
  }, [uid])

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      user,
      displayName: user && name?.uid === user.id ? name.value : '',
      setDisplayName: (v) => user && setName({ uid: user.id, value: v }),
    }),
    [ready, user, name],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
