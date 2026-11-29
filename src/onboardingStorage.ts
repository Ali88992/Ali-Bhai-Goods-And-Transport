const STORAGE_KEY = 'truckhisab.onboarding.v1'

export const hasSeenOnboarding = () => {
  try { return window.localStorage.getItem(STORAGE_KEY) === 'done' } catch { return false }
}

export const markOnboardingSeen = () => {
  try { window.localStorage.setItem(STORAGE_KEY, 'done') } catch { /* storage blocked: show again next time */ }
}
