'use client'
import { useEffect, useState } from 'react'
import { fetchHistory, sendMessage, subscribeToMessages, type DecryptedMessage } from '@/lib/supabase/messages'
import MessageList from './MessageList'
import MessageInput from './MessageInput'

export default function ChatShell({ roomKey, senderRef }: { roomKey: CryptoKey; senderRef: string }) {
  const [messages, setMessages] = useState<DecryptedMessage[]>([])

  useEffect(() => {
    fetchHistory(roomKey).then(setMessages).catch(err => console.error('Failed to load message history', err))
    const unsubscribe = subscribeToMessages(roomKey, m => setMessages(prev => [...prev, m]))
    return unsubscribe
  }, [roomKey])

  return (
    <div className="flex flex-col h-screen bg-zinc-900">
      <header className="p-4 text-zinc-100 font-semibold border-b border-zinc-700">us 💜</header>
      <MessageList messages={messages} ownSenderRef={senderRef} />
      <MessageInput onSend={text => sendMessage(roomKey, senderRef, text)} />
    </div>
  )
}
