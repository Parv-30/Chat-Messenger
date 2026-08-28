export function startIdleTimer(timeoutMs: number, onIdle: () => void): () => void {
  let handle = setTimeout(onIdle, timeoutMs)

  function reset() {
    clearTimeout(handle)
    handle = setTimeout(onIdle, timeoutMs)
  }

  const events = ['mousemove', 'keydown', 'touchstart']
  events.forEach(evt => window.addEventListener(evt, reset))

  return () => {
    clearTimeout(handle)
    events.forEach(evt => window.removeEventListener(evt, reset))
  }
}
