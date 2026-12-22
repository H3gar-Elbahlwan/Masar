import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderApp } from './helpers'

const langButton = () => screen.getByRole('button', { name: /Switch language|تغيير اللغة/ })

describe('display preferences', () => {
  it('opens in English on a first visit, with nothing saved yet', async () => {
    // A first visit: no stored preference at all.
    renderApp('/')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Discover your direction')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(screen.getByRole('button', { name: 'Switch language' })).toBeInTheDocument()
  })

  it('keeps the language a visitor chose earlier, and does not push them back to English', async () => {
    window.localStorage.setItem('masar.lang', 'ar') // the toggle was used on an earlier visit
    renderApp('/')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('اكتشف اتجاهك')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('remembers the chosen language after a reload', async () => {
    const first = renderApp('/explore')
    await screen.findByRole('heading', { level: 1 })
    await first.user.click(langButton())
    first.unmount() // the page is closed...
    renderApp('/explore') // ...and opened again (a new visit, e.g. a direct link)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('استكشف المجالات')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('remembers the theme', async () => {
    const first = renderApp('/')
    await screen.findByRole('heading', { level: 1 })
    await first.user.click(screen.getByRole('button', { name: 'Toggle light/dark theme' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    first.unmount()
    renderApp('/')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('ignores a corrupted stored value and falls back to English', () => {
    window.localStorage.setItem('masar.lang', 'klingon')
    renderApp('/')
    expect(document.documentElement.lang).toBe('en')
  })

  it('keeps working when the browser blocks storage', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { user } = renderApp('/')
    await screen.findByRole('heading', { level: 1 })
    expect(document.documentElement.lang).toBe('en')
    await user.click(langButton())
    expect(document.documentElement.lang).toBe('ar') // still switches, just not remembered
  })

  it('keeps card progress on this device and stores it next to the preferences', async () => {
    const first = renderApp('/cards/net.f01')
    await screen.findByRole('checkbox', { name: /I finished this card/ })
    await first.user.click(screen.getByRole('checkbox', { name: /I finished this card/ }))
    expect(Object.keys(window.localStorage).sort()).toContain('masar.progress.v1')
    first.unmount()
    renderApp('/cards/net.f01')
    expect(await screen.findByRole('checkbox', { name: /I finished this card/ })).toBeChecked()
  })
})
