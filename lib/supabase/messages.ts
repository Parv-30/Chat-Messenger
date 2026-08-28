import { supabase } from './client'
import { encryptString, decryptString } from '../crypto/aead'

export interface DecryptedMessage { id: string; senderRef: string; text: string; createdAt: string; mediaRef?: string }

interface MessageRow {
  id: string
  sender_ref: string
  ciphertext: string
  nonce: string
  media_ref: string | null
  created_at: string
}

export async function sendMessage(roomKey: CryptoKey, senderRef: string, text: string, mediaRef?: string): Promise<void> {
  const payload = await encryptString(roomKey, text)
  const { error } = await supabase
    .from('messages')
    .insert({ sender_ref: senderRef, ciphertext: payload.ciphertext, nonce: payload.nonce, media_ref: mediaRef ?? null })
    .select()
    .single()
  if (error) throw error
}

export async function fetchHistory(roomKey: CryptoKey): Promise<DecryptedMessage[]> {
  const { data, error } = await supabase.from('messages').select('*').order('created_at')
  if (error) throw error
  const results: DecryptedMessage[] = []
  for (const row of data ?? []) {
    try {
      const text = await decryptString(roomKey, { ciphertext: row.ciphertext, nonce: row.nonce })
      results.push({ id: row.id, senderRef: row.sender_ref, text, createdAt: row.created_at, mediaRef: row.media_ref ?? undefined })
    } catch (err) {
      console.warn(`Failed to decrypt message row ${row.id}, skipping`, err)
      continue
    }
  }
  return results
}

export function subscribeToMessages(roomKey: CryptoKey, onMessage: (m: DecryptedMessage) => void): () => void {
  const channel = supabase
    .channel('messages-realtime')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async (payload: { new: MessageRow }) => {
      const row = payload.new
      try {
        const text = await decryptString(roomKey, { ciphertext: row.ciphertext, nonce: row.nonce })
        onMessage({ id: row.id, senderRef: row.sender_ref, text, createdAt: row.created_at, mediaRef: row.media_ref ?? undefined })
      } catch (err) {
        console.warn(`Failed to decrypt realtime message row ${row.id}, skipping`, err)
      }
    })
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}
