import { createContext, useContext } from 'react'

export interface AuthValue {
  ready: boolean
  user: { id: string; email: string | null } | null
  displayName: string
  setDisplayName: (name: string) => void
}

export const AuthContext = createContext<AuthValue>({ ready: true, user: null, displayName: '', setDisplayName: () => {} })
export const useAuth = () => useContext(AuthContext)
