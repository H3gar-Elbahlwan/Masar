let navigateFn: ((to: string) => void) | null = null
export const setNavigate = (fn: ((to: string) => void) | null) => {
  navigateFn = fn
}
export const getNavigate = () => navigateFn
