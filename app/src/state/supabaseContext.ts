import type { SupabaseClient } from '@supabase/supabase-js'
import { createContext } from 'react'
import { supabase } from '../lib/supabase'

/** The client the app talks to. A test can provide a fake one; the default is the real client (null without keys). */
export const SupabaseContext = createContext<SupabaseClient | null>(supabase)
