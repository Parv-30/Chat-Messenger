import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUsers = new Map<string, any>()
let nextUserId = 0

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
            // Distinct id per signup, like real Supabase-generated UUIDs —
            // this matters: the room-key bug this file guards against only
            // manifests when two accounts have DIFFERENT user.id values.
            const record = { id: `user-${nextUserId++}`, ...row }
            mockUsers.set(row.username, record)
            return { data: record, error: null }
          },
        }),
      }),
    }),
  },
}))

import { signup, login } from '@/lib/supabase/auth'

beforeEach(() => {
  mockUsers.clear()
  nextUserId = 0
})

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

  it('throws a clear error when the real password is used but no pairing phrase is given', async () => {
    await signup('alice', 'decoyPw', 'realPw', 'shared-pairing-phrase')
    await expect(login('alice', 'realPw')).rejects.toThrow(/pairing phrase/i)
  })

  it('derives the SAME room key for two different users who share the same pairing phrase', async () => {
    // Two different accounts (different rows, different user.id, different
    // individual passwords) that both used the same pairing phrase must end
    // up with byte-identical room keys — otherwise they can't decrypt each
    // other's messages. roomKey is a non-extractable CryptoKey, so we prove
    // equivalence via encrypt-and-compare-ciphertext, same technique used in
    // tests/unit/kdf.test.ts.
    await signup('alice', 'alice-decoy', 'alice-real-pw', 'shared-verify-phrase')
    await signup('bob', 'bob-decoy', 'bob-real-pw', 'shared-verify-phrase')

    const aliceResult = await login('alice', 'alice-real-pw', 'shared-verify-phrase')
    const bobResult = await login('bob', 'bob-real-pw', 'shared-verify-phrase')

    expect(aliceResult.mode).toBe('real')
    expect(bobResult.mode).toBe('real')
    expect(aliceResult.roomKey).toBeDefined()
    expect(bobResult.roomKey).toBeDefined()

    const iv = new Uint8Array(12).fill(2)
    const plaintext = new TextEncoder().encode('cross-account room key equivalence check')
    const ctAlice = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aliceResult.roomKey!, plaintext)
    const ctBob = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, bobResult.roomKey!, plaintext)
    expect(new Uint8Array(ctAlice)).toEqual(new Uint8Array(ctBob))
  })

  it('derives DIFFERENT room keys for two users with different pairing phrases', async () => {
    await signup('alice', 'alice-decoy', 'alice-real-pw', 'phrase-one')
    await signup('bob', 'bob-decoy', 'bob-real-pw', 'phrase-two')

    const aliceResult = await login('alice', 'alice-real-pw', 'phrase-one')
    const bobResult = await login('bob', 'bob-real-pw', 'phrase-two')

    const iv = new Uint8Array(12).fill(2)
    const plaintext = new TextEncoder().encode('cross-account room key equivalence check')
    const ctAlice = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aliceResult.roomKey!, plaintext)
    const ctBob = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, bobResult.roomKey!, plaintext)
    expect(new Uint8Array(ctAlice)).not.toEqual(new Uint8Array(ctBob))
  })
})
