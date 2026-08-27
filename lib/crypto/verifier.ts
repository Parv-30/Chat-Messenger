import { deriveVerifierHash } from './kdf'

export interface VerifierRecord { hash: string; salt: string }

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
}
function fromBase64(b64: string): Uint8Array {
  return new Uint8Array(atob(b64).split('').map(c => c.charCodeAt(0)))
}

export async function createVerifier(password: string): Promise<VerifierRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await deriveVerifierHash(password, salt)
  return { hash, salt: toBase64(salt) }
}

export async function checkVerifier(password: string, record: VerifierRecord): Promise<boolean> {
  const salt = fromBase64(record.salt)
  const hash = await deriveVerifierHash(password, salt)
  return hash === record.hash
}
