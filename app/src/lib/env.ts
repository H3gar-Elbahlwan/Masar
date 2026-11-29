/**
 * Reads environment variables in one place.
 * Only variables starting with VITE_ reach the browser, and they are PUBLIC. Never store secrets here.
 */
export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'MASAR',
} as const
