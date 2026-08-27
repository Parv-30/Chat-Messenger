import { describe, it, expect, beforeEach } from 'vitest'
import { setSession, getSession, wipeSession } from '@/lib/session'

describe('session', () => {
  beforeEach(() => wipeSession())

  it('stores and retrieves a session', () => {
    setSession({ userId: 'u1', mode: 'real' })
    expect(getSession()).toEqual({ userId: 'u1', mode: 'real' })
  })

  it('wipeSession clears the session', () => {
    setSession({ userId: 'u1', mode: 'real' })
    wipeSession()
    expect(getSession()).toBeNull()
  })
})
