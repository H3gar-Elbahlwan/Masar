import { useContext, useEffect, useState } from 'react'
import { askOnce, getAdminAnswer } from '../lib/adminCache'
import { AdminOverrideContext } from './adminContext'
import { useAuth } from './authContext'
import { SupabaseContext } from './supabaseContext'

export type AdminStatus = 'loading' | 'admin' | 'not-admin'

/**
 * Is the signed-in person an admin? Asked from the database (is_admin()) once per user per session.
 * This only decides what the page SHOWS; what an admin may WRITE is enforced by Row Level Security on the server.
 */
export function useAdminStatus(): AdminStatus {
  const forced = useContext(AdminOverrideContext)
  const client = useContext(SupabaseContext)
  const { ready, user } = useAuth()
  const uid = user?.id ?? null
  const [settled, setSettled] = useState<string | null>(null) // the user whose question has finished (answered or failed)
  const cached = uid ? getAdminAnswer(uid) : undefined

  useEffect(() => {
    if (forced !== null || !client || !uid || getAdminAnswer(uid) !== undefined) return
    let live = true
    askOnce(uid, async () => {
      const { data, error } = await client.rpc('is_admin')
      if (error) throw error
      return data === true
    }).then(() => {
      if (live) setSettled(uid)
    })
    return () => {
      live = false
    }
  }, [forced, client, uid])

  if (forced !== null) return forced ? 'admin' : 'not-admin'
  if (!client) return 'not-admin'
  if (!ready) return 'loading'
  if (!uid) return 'not-admin'
  if (cached !== undefined) return cached ? 'admin' : 'not-admin'
  return settled === uid ? 'not-admin' : 'loading' // a failed question counts as "not admin" for now and is asked again next time
}

export const useIsAdmin = (): boolean => useAdminStatus() === 'admin'
