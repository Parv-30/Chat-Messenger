'use client'
import { useEffect, useState } from 'react'
import { fetchHistory, sendMessage, subscribeToMessages, type DecryptedMessage } from '@/lib/supabase/messages'
import { addReaction, fetchReactions, subscribeToReactions, type DecryptedReaction } from '@/lib/supabase/reactions'
import MessageList from './MessageList'
import MessageInput from './MessageInput'

function groupByMessageId(reactions: DecryptedReaction[]): Record<string, DecryptedReaction[]> {
  const grouped: Record<string, DecryptedReaction[]> = {}
  for (const r of reactions) {
    if (!grouped[r.messageId]) grouped[r.messageId] = []
    grouped[r.messageId].push(r)
  }
  return grouped
}

export default function ChatShell({ roomKey, senderRef }: { roomKey: CryptoKey; senderRef: string }) {
  const [messages, setMessages] = useState<DecryptedMessage[]>([])
  const [reactions, setReactions] = useState<DecryptedReaction[]>([])

  useEffect(() => {
    fetchHistory(roomKey).then(async loaded => {
      setMessages(loaded)
      if (loaded.length > 0) {
        try {
          const loadedReactions = await fetchReactions(roomKey, loaded.map(m => m.id))
          setReactions(loadedReactions)
        } catch (err) {
          console.error('Failed to load reactions', err)
        }
      }
    }).catch(err => console.error('Failed to load message history', err))

    const unsubscribeMessages = subscribeToMessages(roomKey, m => setMessages(prev => [...prev, m]))
    const unsubscribeReactions = subscribeToReactions(roomKey, r => setReactions(prev => [...prev, r]))
    return () => {
      unsubscribeMessages()
      unsubscribeReactions()
    }
  }, [roomKey])

  function handleReact(messageId: string, emoji: string) {
    addReaction(roomKey, messageId, senderRef, emoji).catch(err => console.error('Failed to add reaction', err))
  }

  return (
    <div className="flex flex-col h-screen bg-zinc-900">
      <header className="p-4 text-zinc-100 font-semibold border-b border-zinc-700">us 💜</header>
      <MessageList
        messages={messages}
        ownSenderRef={senderRef}
        roomKey={roomKey}
        reactionsByMessageId={groupByMessageId(reactions)}
        onReact={handleReact}
      />
      <MessageInput
        roomKey={roomKey}
        onSend={(text, mediaRef) => sendMessage(roomKey, senderRef, text, mediaRef)}
      />
    </div>
  )
}
