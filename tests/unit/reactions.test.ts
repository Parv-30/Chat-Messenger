import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockRows: any[] = []

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: () => ({
      insert: (row: any) => ({
        select: () => ({ single: async () => { const r = { id: `r-${mockRows.length+1}`, ...row }; mockRows.push(r); return { data: r, error: null } } }),
      }),
      select: () => ({ in: async () => ({ data: [...mockRows], error: null }) }),
    }),
  },
}))

import { addReaction, fetchReactions } from '@/lib/supabase/reactions'
import { deriveRoomKey } from '@/lib/crypto/kdf'

beforeEach(() => { mockRows.length = 0 })

describe('reactions', () => {
  it('adds and fetches a decrypted reaction', async () => {
    const key = await deriveRoomKey('pw', 'pairing', new Uint8Array(16).fill(4))
    await addReaction(key, 'msg-1', 'partnerA', '❤️')
    const reactions = await fetchReactions(key, ['msg-1'])
    expect(reactions).toHaveLength(1)
    expect(reactions[0].emoji).toBe('❤️')
  })

  it('skips a reaction row that fails to decrypt instead of failing the whole fetch', async () => {
    const key = await deriveRoomKey('pw', 'pairing', new Uint8Array(16).fill(4))
    const otherKey = await deriveRoomKey('different-pw', 'different-pairing', new Uint8Array(16).fill(7))

    // A reaction encrypted under a different room key (simulates stale/foreign data).
    await addReaction(otherKey, 'msg-1', 'partnerB', '😂')
    // A reaction encrypted under the correct room key.
    await addReaction(key, 'msg-1', 'partnerA', '❤️')

    const reactions = await fetchReactions(key, ['msg-1'])
    expect(reactions).toHaveLength(1)
    expect(reactions[0].emoji).toBe('❤️')
    expect(reactions[0].senderRef).toBe('partnerA')
  })
})
