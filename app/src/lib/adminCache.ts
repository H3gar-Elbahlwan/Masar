// The answer to "is this user an admin?" is asked once per user per session, however many components want it.
const answers = new Map<string, boolean>()
const pending = new Map<string, Promise<boolean | null>>()

export const getAdminAnswer = (uid: string): boolean | undefined => answers.get(uid)

/** Forget everything (called on sign-out, and between tests). */
export function clearAdminCache(): void {
  answers.clear()
  pending.clear()
}

/**
 * Returns the cached answer, or runs `ask` once and shares its result with every caller.
 * A failed question (`ask` throws) is NOT cached, so a network hiccup is retried later; it resolves to null.
 */
export function askOnce(uid: string, ask: () => Promise<boolean>): Promise<boolean | null> {
  const known = answers.get(uid)
  if (known !== undefined) return Promise.resolve(known)
  let request = pending.get(uid)
  if (!request) {
    request = ask().then(
      (answer) => {
        answers.set(uid, answer)
        pending.delete(uid)
        return answer
      },
      () => {
        pending.delete(uid)
        return null
      },
    )
    pending.set(uid, request)
  }
  return request
}
