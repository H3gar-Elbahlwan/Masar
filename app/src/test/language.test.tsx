import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { answerQuiz, clickNav, renderApp } from './helpers'

const toggle = () => screen.getByRole('button', { name: /^(ع|EN)$/ })

describe('language switching', () => {
  it('starts in English LTR and flips the whole document to Arabic RTL and back', async () => {
    const { user } = renderApp('/')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    await user.click(toggle())
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(toggle()).toHaveTextContent('EN')
    await user.click(toggle())
    expect(document.documentElement.dir).toBe('ltr')
  })

  it('translates every main screen', async () => {
    const { user, container } = renderApp('/')
    await user.click(toggle())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('اكتشف اتجاهك')
    await clickNav(user, container, 'استكشف')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('استكشف المجالات')
    expect(screen.getAllByText(/^البرمجة · /).length).toBeGreaterThan(0) // category + Arabic description
    await clickNav(user, container, 'اكتشف')
    expect(screen.getByText('سؤال 1/6')).toBeInTheDocument()
    await clickNav(user, container, 'التجارب')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('تجارب المبتدئين')
    expect(screen.getByText('3 خطوات · حوالي 10 دقيقة')).toBeInTheDocument()
    await clickNav(user, container, 'المسار')
    expect(screen.getByText('قراءة · 20 دقيقة')).toBeInTheDocument()
    await clickNav(user, container, 'الفرص')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('الفرص')
    await clickNav(user, container, 'لوحتي')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('أهلاً بيك')
  })

  it('keeps the chosen language while navigating between screens', async () => {
    const { user, container } = renderApp('/')
    await user.click(toggle())
    for (const label of ['استكشف', 'لوحتي', 'المسار', 'الفرص']) {
      await clickNav(user, container, label)
      expect(document.documentElement.dir).toBe('rtl')
    }
  })

  it('translates notifications, even one that is already visible', async () => {
    const { user, container } = renderApp('/roadmap/net')
    const tasks = screen.getAllByRole('checkbox')
    await user.click(tasks[0])
    await user.click(tasks[1])
    const toast = container.querySelector('.toast') as HTMLElement
    expect(toast).toHaveClass('on')
    expect(toast).toHaveTextContent('Stage complete!')
    await user.click(toggle())
    expect(toast).toHaveTextContent('مرحلة مكتملة!')
  })

  it('translates empty states', async () => {
    const { user, container } = renderApp('/roadmap/cc')
    await user.click(toggle())
    await clickNav(user, container, 'لوحتي')
    expect(screen.getByText('ابدأ بالاختبار أو اختار مجال الأول.')).toBeInTheDocument()
  })

  it('translates the quiz, its answers and the track data', async () => {
    const { user, container } = renderApp('/discover')
    await user.click(toggle())
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('أنهي مهمة أقرب ليك؟')
    await answerQuiz(user, container, [0, 0, 0, 0, 0, 0])
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('أنسب 3 مسارات لك')
  })
})
