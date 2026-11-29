import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { clickNav, renderApp } from './helpers'

const langButton = () => screen.getByRole('button', { name: /^(ع|EN)$/ })

describe('display preferences', () => {
  it('remembers the chosen language after a reload', async () => {
    const first = renderApp('/explore')
    await first.user.click(langButton())
    first.unmount() // the page is closed...
    renderApp('/dashboard') // ...and opened again (a new visit, e.g. a direct link)
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('أهلاً بيك')
  })

  it('remembers the theme', async () => {
    const first = renderApp('/')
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
    expect(document.documentElement.lang).toBe('en')
    await user.click(langButton())
    expect(document.documentElement.lang).toBe('ar') // still switches, just not remembered
  })

  it('stores only preferences: progress and XP are not remembered (guest mode)', async () => {
    const first = renderApp('/roadmap/net')
    await first.user.click(screen.getAllByRole('checkbox')[0])
    expect(screen.getByText('1/6')).toBeInTheDocument()
    expect(Object.keys(window.localStorage).sort()).toEqual(['masar.lang', 'masar.theme'])
    first.unmount()
    const second = renderApp('/roadmap/net')
    expect(screen.getByText('0/6')).toBeInTheDocument()
    await clickNav(second.user, second.container, 'Dashboard')
    expect(second.container.querySelector('.pn b')).toHaveTextContent('0 XP')
  })
})
