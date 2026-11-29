import { useEffect, useRef } from 'react'

/**
 * Scroll-reveal: elements marked data-r fade in when they enter the viewport.
 * Same behaviour as the prototype's IntersectionObserver (threshold 0.15).
 */
export function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        }),
      { threshold: 0.15 },
    )
    root.querySelectorAll('[data-r]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return ref
}
