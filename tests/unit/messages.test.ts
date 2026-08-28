import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockRows: any[] = []

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: () => ({
      insert: (row: any) => ({
        select: () => ({
          single: async () => {
            const record = { id: `msg-${mockRows.length + 1}`, created_at: new Date().toISOString(), ...row }
            mockRows.push(record)
            return { data: record, error: null }
          },
        }),
      }),
      select: () => ({
        order: async () => ({ data: [...mockRows], error: null }),
      }),
    }),
  },
}))

import { sendMessage, fetchHistory } from '@/lib/supabase/messages'
import { deriveRoomKey } from '@/lib/crypto/kdf'

beforeEach(() => { mockRows.length = 0 })

describe('messages', () => {
  it('sends and fetches a decrypted message', async () => {
    const key = await deriveRoomKey('pw', 'pairing', new Uint8Array(16).fill(9))
    await sendMessage(key, 'partnerA', 'hey love')
    const history = await fetchHistory(key)
    expect(history).toHaveLength(1)
    expect(history[0].text).toBe('hey love')
    expect(history[0].senderRef).toBe('partnerA')
  })

  it('skips a row that fails to decrypt instead of failing the whole fetch', async () => {
    const key = await deriveRoomKey('pw', 'pairing', new Uint8Array(16).fill(9))
    const otherKey = await deriveRoomKey('different-pw', 'different-pairing', new Uint8Array(16).fill(3))

    // A row encrypted under a different room key (simulates stale/foreign data).
    await sendMessage(otherKey, 'partnerB', 'not decryptable with key')
    // A row encrypted under the correct room key.
    await sendMessage(key, 'partnerA', 'hey love')

    const history = await fetchHistory(key)
    expect(history).toHaveLength(1)
    expect(history[0].text).toBe('hey love')
    expect(history[0].senderRef).toBe('partnerA')
  })
})
