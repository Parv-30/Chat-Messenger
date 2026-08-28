import { supabase } from './client'
import { encryptString, decryptString } from '../crypto/aead'

export interface DecryptedReaction { id: string; messageId: string; senderRef: string; emoji: string }

interface ReactionRow {
  id: string
  message_id: string
  sender_ref: string
  ciphertext: string
  nonce: string
  created_at: string
}

export async function addReaction(roomKey: CryptoKey, messageId: string, senderRef: string, emoji: string): Promise<void> {
  const payload = await encryptString(roomKey, emoji)
  const { error } = await supabase
    .from('reactions')
    .insert({ message_id: messageId, sender_ref: senderRef, ciphertext: payload.ciphertext, nonce: payload.nonce })
    .select()
    .single()
  if (error) throw error
}

export async function fetchReactions(roomKey: CryptoKey, messageIds: string[]): Promise<DecryptedReaction[]> {
  const { data, error } = await supabase.from('reactions').select('*').in('message_id', messageIds)
  if (error) throw error
  const results: DecryptedReaction[] = []
  for (const row of data ?? []) {
    try {
      const emoji = await decryptString(roomKey, { ciphertext: row.ciphertext, nonce: row.nonce })
      results.push({ id: row.id, messageId: row.message_id, senderRef: row.sender_ref, emoji })
    } catch (err) {
      console.warn(`Failed to decrypt reaction row ${row.id}, skipping`, err)
      continue
    }
  }
  return results
}

export function subscribeToReactions(roomKey: CryptoKey, onReaction: (r: DecryptedReaction) => void): () => void {
  const channel = supabase
    .channel('reactions-realtime')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reactions' }, async (payload: { new: ReactionRow }) => {
      const row = payload.new
      try {
        const emoji = await decryptString(roomKey, { ciphertext: row.ciphertext, nonce: row.nonce })
        onReaction({ id: row.id, messageId: row.message_id, senderRef: row.sender_ref, emoji })
      } catch (err) {
        console.warn(`Failed to decrypt realtime reaction row ${row.id}, skipping`, err)
      }
    })
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}
