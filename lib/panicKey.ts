let lastEscTime = 0
const DOUBLE_TAP_WINDOW_MS = 600

export function isPanicCombo(e: KeyboardEvent): boolean {
  if (e.key !== 'Escape') return false
  const now = Date.now()
  const isDoubleTap = now - lastEscTime < DOUBLE_TAP_WINDOW_MS
  lastEscTime = now
  return isDoubleTap
}
