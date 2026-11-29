/**
 * Remembers display preferences (language and theme) in the browser, so a refresh or a direct link keeps them.
 * Only these two preferences are stored. Learning progress and quiz results are NOT stored (guest mode).
 * Every access is wrapped because browsers can block storage (private mode, strict settings).
 */
const PREFIX = 'masar.'

export function loadPreference<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  try {
    const value = window.localStorage.getItem(PREFIX + key)
    return (allowed as readonly string[]).includes(value ?? '') ? (value as T) : fallback
  } catch {
    return fallback
  }
}

export function savePreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(PREFIX + key, value)
  } catch {
    // Storage is blocked: the preference simply is not remembered.
  }
}
