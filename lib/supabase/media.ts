import { supabase } from './client'
import { encryptBytes, decryptBytes } from '../crypto/aead'

export async function uploadEncryptedMedia(roomKey: CryptoKey, file: Blob, mimeType: string): Promise<string> {
  const data = new Uint8Array(await file.arrayBuffer())
  const { ciphertext, nonce } = await encryptBytes(roomKey, data)
  const combined = new Uint8Array(nonce.length + ciphertext.length)
  combined.set(nonce)
  combined.set(ciphertext, nonce.length)

  const path = crypto.randomUUID()
  const { error } = await supabase.storage.from('media').upload(path, new Blob([combined]), {
    contentType: 'application/octet-stream',
  })
  if (error) throw error
  return path
}

export async function downloadAndDecryptMedia(roomKey: CryptoKey, mediaRef: string): Promise<Blob> {
  const { data, error } = await supabase.storage.from('media').download(mediaRef)
  if (error) throw error
  const combined = new Uint8Array(await data.arrayBuffer())
  const nonce = combined.slice(0, 12)
  const ciphertext = combined.slice(12)
  const plaintext = await decryptBytes(roomKey, ciphertext, nonce)
  return new Blob([Uint8Array.from(plaintext)])
}
