import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/content'
import { answerQuiz, clickNav, firstHeading, renderApp } from './helpers'

const toggle = () => screen.getByRole('button', { name: /تغيير اللغة|Switch language/ })
const heading = () => firstHeading()

describe('language switching', () => {
  it('starts in English LTR and flips the whole document to Arabic RTL and back', async () => {
    const { user } = renderApp('/')
    await heading()
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    await user.click(toggle())
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(toggle()).toHaveTextContent('EN')
    await user.click(toggle())
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('the language switch has an accessible name (M)', async () => {
    const { user } = renderApp('/')
    await heading()
    expect(screen.getByRole('button', { name: 'Switch language' })).toHaveTextContent('ع')
    await user.click(toggle())
    expect(screen.getByRole('button', { name: 'تغيير اللغة' })).toHaveTextContent('EN')
  })

  it('translates every main screen', async () => {
    const { user, container } = renderApp('/')
    await heading()
    await user.click(toggle())
    expect(await heading()).toHaveTextContent('اكتشف اتجاهك')
    await clickNav(user, container, 'استكشف')
    expect(await heading()).toHaveTextContent('استكشف المجالات')
    expect(screen.getAllByText(/^البرمجة · /).length).toBeGreaterThan(0) // category + Arabic description
    await clickNav(user, container, 'المسارات')
    expect(await screen.findByRole('heading', { level: 1, name: 'المسارات' })).toBeInTheDocument()
    await clickNav(user, container, 'اختبار الشغف')
    expect(await heading()).toHaveTextContent('اختبار الشغف')
    await clickNav(user, container, 'الفرص')
    expect(await heading()).toHaveTextContent('رادار الفرص')
    await clickNav(user, container, 'لوحتي')
    expect(await screen.findByRole('heading', { level: 1, name: 'لوحتي' })).toBeInTheDocument()
  })

  it('keeps the chosen language while navigating between screens', async () => {
    const { user, container } = renderApp('/')
    await heading()
    await user.click(toggle())
    for (const label of ['استكشف', 'المسارات', 'اختبار الشغف', 'لوحتي']) {
      await clickNav(user, container, label)
      await heading()
      expect(document.documentElement.dir).toBe('rtl')
    }
  })

  it('translates notifications, even one that is already visible', async () => {
    const { user, container } = renderApp('/discover')
    await heading()
    await answerQuiz(user, container, Array.from({ length: QUESTIONS.length }, () => 0))
    await heading()
    const toast = container.querySelector('.toast') as HTMLElement
    expect(toast).toHaveClass('on')
    expect(toast).toHaveTextContent('First discovery unlocked')
    await user.click(toggle())
    expect(toast).toHaveTextContent('أول اكتشاف اتفتح')
  })

  it('translates empty states', async () => {
    const { user } = renderApp('/dashboard')
    await heading()
    await user.click(toggle())
    expect(await screen.findByText(/لسه ما بدأتش أي كارت/)).toBeInTheDocument()
  })

  it('translates the quiz, its answers and the track data', async () => {
    const { user, container } = renderApp('/discover')
    await heading()
    await user.click(toggle())
    expect(await heading()).toHaveTextContent('اختبار الشغف') // the intro screen
    await user.click(screen.getByRole('button', { name: 'ابدأ الاختبار' }))
    const first = QUESTIONS[0]
    expect(await screen.findByRole('heading', { level: 2 })).toHaveTextContent(first.prompt[1])
    for (const o of first.options) expect(container.textContent).toContain(o.label[1])
    await answerQuiz(user, container, Array.from({ length: QUESTIONS.length }, () => 0))
    expect(await heading()).toHaveTextContent('اختبار الشغف: أنسب 3 مسارات ليك')
    expect(container.querySelectorAll('[data-testid="track-profile"]')).toHaveLength(3)
  })
})
