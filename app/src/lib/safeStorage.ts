/**
 * localStorage for the Supabase client, with a fallback for browsers that block storage (private mode,
 * site data turned off, a full quota). A blocked read or write throws, and Supabase auth reads the stored
 * session while the client starts, so an unguarded read there rejected during start-up and took the whole
 * screen down with it.
 *
 * This keeps the same Storage shape and never throws: the first failure switches it to an in-memory store,
 * so the app still works and only loses the session across a reload. Reads and writes after that point use
 * the memory store alone, so a half-working browser cannot show a session it did not save.
 */
const memory = new Map<string, string>()
let blocked = false

const store = () => (typeof window === 'undefined' ? null : window.localStorage)

/** Runs a localStorage call, and reports whether storage refused it. */
function attempt<T>(call: (ls: Storage) => T, fallback: () => T): T {
  const ls = store()
  if (!ls) {
    blocked = true
    return fallback()
  }
  if (blocked) return fallback()
  try {
    return call(ls)
  } catch {
    blocked = true
    return fallback()
  }
}

export const safeStorage: Storage = {
  get length() {
    return attempt(
      (ls) => ls.length,
      () => memory.size,
    )
  },
  key: (index) =>
    attempt(
      (ls) => ls.key(index),
      () => [...memory.keys()][index] ?? null,
    ),
  getItem: (key) =>
    attempt(
      (ls) => ls.getItem(key),
      () => memory.get(key) ?? null,
    ),
  setItem: (key, value) => {
    attempt(
      (ls) => ls.setItem(key, value),
      () => {
        memory.set(key, value)
      },
    )
  },
  removeItem: (key) => {
    attempt(
      (ls) => ls.removeItem(key),
      () => {
        memory.delete(key)
      },
    )
  },
  clear: () => {
    attempt(
      (ls) => ls.clear(),
      () => {
        memory.clear()
      },
    )
  },
}
