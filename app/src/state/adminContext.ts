import { createContext } from 'react'

/** Tests (and nothing else) can force the answer. null = ask the database. */
export const AdminOverrideContext = createContext<boolean | null>(null)
