import { describe, it, expect } from 'vitest'
import { encryptString, decryptString, encryptBytes, decryptBytes } from '@/lib/crypto/aead'
import { deriveRoomKey } from '@/lib/crypto/kdf'

async function testKey(): Promise<CryptoKey> {
  return deriveRoomKey('pw', 'pairing', new Uint8Array(16).fill(1))
}

describe('encryptString/decryptString', () => {
  it('round-trips plaintext', async () => {
    const key = await testKey()
    const payload = await encryptString(key, 'hello love')
    expect(payload.ciphertext).not.toContain('hello love')
    const plaintext = await decryptString(key, payload)
    expect(plaintext).toBe('hello love')
  })

  it('produces different ciphertext each call (random nonce)', async () => {
    const key = await testKey()
    const p1 = await encryptString(key, 'same message')
    const p2 = await encryptString(key, 'same message')
    expect(p1.ciphertext).not.toBe(p2.ciphertext)
    expect(p1.nonce).not.toBe(p2.nonce)
  })

  it('fails to decrypt with wrong key', async () => {
    const key = await testKey()
    const wrongKey = await deriveRoomKey('other', 'pairing', new Uint8Array(16).fill(1))
    const payload = await encryptString(key, 'secret')
    await expect(decryptString(wrongKey, payload)).rejects.toThrow()
  })
})

describe('encryptBytes/decryptBytes', () => {
  it('round-trips binary data', async () => {
    const key = await testKey()
    const data = new Uint8Array([1, 2, 3, 255, 0, 128])
    const { ciphertext, nonce } = await encryptBytes(key, data)
    const decrypted = await decryptBytes(key, ciphertext, nonce)
    expect(decrypted).toEqual(data)
  })
})
