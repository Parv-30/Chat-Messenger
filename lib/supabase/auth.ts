import { supabase } from './client'
import { createVerifier, checkVerifier, type VerifierRecord } from '../crypto/verifier'
import { deriveRoomKey } from '../crypto/kdf'

export interface LoginResult {
  mode: 'decoy' | 'real' | 'invalid'
  userId?: string
  roomKey?: CryptoKey
}

export async function signup(
  username: string,
  decoyPassword: string,
  realPassword: string,
  pairingSecret: string
): Promise<{ userId: string }> {
  const decoyVerifier = await createVerifier(decoyPassword)
  const realVerifier = await createVerifier(realPassword)
  const { data, error } = await supabase
    .from('users')
    .insert({
      username,
      decoy_hash: decoyVerifier.hash,
      decoy_salt: decoyVerifier.salt,
      real_hash: realVerifier.hash,
      real_salt: realVerifier.salt,
    })
    .select()
    .single()
  if (error) throw error
  return { userId: data.id }
}

export async function login(
  username: string,
  password: string,
  pairingSecretIfNeeded?: string
): Promise<LoginResult> {
  const { data: user } = await supabase.from('users').select('*').eq('username', username).maybeSingle()
  if (!user) return { mode: 'invalid' }

  const decoyRecord: VerifierRecord = { hash: user.decoy_hash, salt: user.decoy_salt }
  const realRecord: VerifierRecord = { hash: user.real_hash, salt: user.real_salt }

  if (await checkVerifier(password, realRecord)) {
    const salt = new TextEncoder().encode(user.id).slice(0, 16)
    const paddedSalt = new Uint8Array(16)
    paddedSalt.set(salt)
    const roomKey = await deriveRoomKey(password, pairingSecretIfNeeded ?? '', paddedSalt)
    return { mode: 'real', userId: user.id, roomKey }
  }
  if (await checkVerifier(password, decoyRecord)) {
    return { mode: 'decoy', userId: user.id }
  }
  return { mode: 'invalid' }
}
