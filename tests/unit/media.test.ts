import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    storage: {
      from: () => ({
        upload: vi.fn(async (path: string, _data: any) => ({ data: { path }, error: null })),
        download: vi.fn(async (_path: string) => {
          // returns the last-uploaded encrypted bytes stashed on globalThis by the test
          return { data: (globalThis as any).__lastUploadedBlob, error: null }
        }),
      }),
    },
  },
}))

import { uploadEncryptedMedia, downloadAndDecryptMedia } from '@/lib/supabase/media'
import { deriveRoomKey } from '@/lib/crypto/kdf'
import { encryptBytes } from '@/lib/crypto/aead'

describe('media', () => {
  it('round-trips an encrypted upload/download', async () => {
    const key = await deriveRoomKey('pw', 'pairing', new Uint8Array(16).fill(6))
    const original = new Uint8Array([10, 20, 30, 40])
    const { ciphertext, nonce } = await encryptBytes(key, original)
    const combined = new Uint8Array(nonce.length + ciphertext.length)
    combined.set(nonce); combined.set(ciphertext, nonce.length)
    ;(globalThis as any).__lastUploadedBlob = new Blob([combined])

    const ref = await uploadEncryptedMedia(key, new Blob([original]), 'image/png')
    expect(typeof ref).toBe('string')

    const decrypted = await downloadAndDecryptMedia(key, ref)
    const decryptedBytes = new Uint8Array(await decrypted.arrayBuffer())
    expect(decryptedBytes).toEqual(original)
  })
})
