import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// Every MASAR screen loads its chunk lazily, and MasarRoot then imports the 3 MB master file, so a page
// can take well over the 1s default before it renders. Waiting longer only changes when a query gives up:
// a query that finds its element still resolves at once.
configure({ asyncUtilTimeout: 5000 })

// jsdom has no IntersectionObserver or scrolling; the app only uses them for decoration.
class FakeIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
globalThis.IntersectionObserver = FakeIntersectionObserver as unknown as typeof IntersectionObserver
window.scrollTo = () => {}

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  document.documentElement.lang = 'en'
  document.documentElement.dir = 'ltr'
})
