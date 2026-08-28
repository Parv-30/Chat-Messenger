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
})
