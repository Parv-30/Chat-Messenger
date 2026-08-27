export interface EncryptedPayload { ciphertext: string; nonce: string }

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
}
function fromBase64(b64: string): Uint8Array {
  return new Uint8Array(atob(b64).split('').map(c => c.charCodeAt(0)))
}

export async function encryptBytes(key: CryptoKey, data: Uint8Array) {
  const nonce = crypto.getRandomValues(new Uint8Array(12))
  const ctBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: Uint8Array.from(nonce) }, key, Uint8Array.from(data))
  return { ciphertext: new Uint8Array(ctBuf), nonce }
}

export async function decryptBytes(key: CryptoKey, ciphertext: Uint8Array, nonce: Uint8Array): Promise<Uint8Array> {
  const ptBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(nonce) }, key, Uint8Array.from(ciphertext))
  return new Uint8Array(ptBuf)
}

export async function encryptString(key: CryptoKey, plaintext: string): Promise<EncryptedPayload> {
  const data = new TextEncoder().encode(plaintext)
  const { ciphertext, nonce } = await encryptBytes(key, data)
  return { ciphertext: toBase64(ciphertext), nonce: toBase64(nonce) }
}

export async function decryptString(key: CryptoKey, payload: EncryptedPayload): Promise<string> {
  const plaintextBytes = await decryptBytes(key, fromBase64(payload.ciphertext), fromBase64(payload.nonce))
  return new TextDecoder().decode(plaintextBytes)
}
