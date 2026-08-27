import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUsers = new Map<string, any>()

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        eq: (_col: string, val: string) => ({
          maybeSingle: async () => ({ data: mockUsers.get(val) ?? null, error: null }),
        }),
      }),
      insert: (row: any) => ({
        select: () => ({
          single: async () => {
            const record = { id: 'user-1', ...row }
            mockUsers.set(row.username, record)
            return { data: record, error: null }
          },
        }),
      }),
    }),
  },
}))

import { signup, login } from '@/lib/supabase/auth'

beforeEach(() => mockUsers.clear())

describe('signup + login', () => {
  it('logs in with the real password and returns a room key', async () => {
    await signup('alice', 'decoyPw', 'realPw', 'shared-pairing-phrase')
    const result = await login('alice', 'realPw', 'shared-pairing-phrase')
    expect(result.mode).toBe('real')
    expect(result.roomKey).toBeDefined()
  })

  it('logs in with the decoy password and returns decoy mode, no room key', async () => {
    await signup('alice', 'decoyPw', 'realPw', 'shared-pairing-phrase')
    const result = await login('alice', 'decoyPw')
    expect(result.mode).toBe('decoy')
    expect(result.roomKey).toBeUndefined()
  })

  it('returns invalid for a wrong password', async () => {
    await signup('alice', 'decoyPw', 'realPw', 'shared-pairing-phrase')
    const result = await login('alice', 'totallyWrong')
    expect(result.mode).toBe('invalid')
  })
})
