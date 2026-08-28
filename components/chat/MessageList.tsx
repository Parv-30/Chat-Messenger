'use client'
import { useEffect, useRef } from 'react'
import type { DecryptedMessage } from '@/lib/supabase/messages'
import type { DecryptedReaction } from '@/lib/supabase/reactions'
import MessageBubble from './MessageBubble'

export default function MessageList({
  messages,
  ownSenderRef,
  roomKey,
  reactionsByMessageId,
  onReact,
}: {
  messages: DecryptedMessage[]
  ownSenderRef: string
  roomKey: CryptoKey
  reactionsByMessageId?: Record<string, DecryptedReaction[]>
  onReact?: (messageId: string, emoji: string) => void
}) {
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages.length])

  return (
    <div className="flex-1 overflow-y-auto py-2">
      {messages.map(m => (
        <MessageBubble
          key={m.id}
          message={m}
          isOwn={m.senderRef === ownSenderRef}
          roomKey={roomKey}
          reactions={reactionsByMessageId?.[m.id] ?? []}
          onReact={onReact ? (emoji: string) => onReact(m.id, emoji) : undefined}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
