// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { startIdleTimer } from '@/lib/idleTimer'

describe('startIdleTimer', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('calls onIdle after the timeout with no activity', () => {
    const onIdle = vi.fn()
    startIdleTimer(1000, onIdle)
    vi.advanceTimersByTime(1000)
    expect(onIdle).toHaveBeenCalledOnce()
  })

  it('resets the timer on activity event', () => {
    const onIdle = vi.fn()
    startIdleTimer(1000, onIdle)
    vi.advanceTimersByTime(600)
    window.dispatchEvent(new Event('mousemove'))
    vi.advanceTimersByTime(600)
    expect(onIdle).not.toHaveBeenCalled()
    vi.advanceTimersByTime(400)
    expect(onIdle).toHaveBeenCalledOnce()
  })
})
