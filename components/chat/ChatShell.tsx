'use client'
import { useEffect, useState } from 'react'
import { fetchHistory, sendMessage, subscribeToMessages, type DecryptedMessage } from '@/lib/supabase/messages'
import { addReaction, fetchReactions, subscribeToReactions, type DecryptedReaction } from '@/lib/supabase/reactions'
import { startIdleTimer } from '@/lib/idleTimer'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import DaysTogether from './DaysTogether'

const IDLE_TIMEOUT_MS = 5 * 60 * 1000

function groupByMessageId(reactions: DecryptedReaction[]): Record<string, DecryptedReaction[]> {
  const grouped: Record<string, DecryptedReaction[]> = {}
  for (const r of reactions) {
    if (!grouped[r.messageId]) grouped[r.messageId] = []
    grouped[r.messageId].push(r)
  }
  return grouped
}

export default function ChatShell({
  roomKey,
  senderRef,
  onIdleLock,
}: {
  roomKey: CryptoKey
  senderRef: string
  onIdleLock: () => void
}) {
  const [messages, setMessages] = useState<DecryptedMessage[]>([])
  const [reactions, setReactions] = useState<DecryptedReaction[]>([])

  useEffect(() => {
    const stop = startIdleTimer(IDLE_TIMEOUT_MS, onIdleLock)
    return stop
  }, [onIdleLock])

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
    <div className="flex flex-col h-screen bg-starfield relative overflow-hidden">
      <header className="relative z-10 flex flex-col p-4 text-zinc-100 font-semibold border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">us 💜</span>
        <DaysTogether />
      </header>
      <div className="relative z-10 flex flex-1 flex-col min-h-0">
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
    </div>
  )
}
