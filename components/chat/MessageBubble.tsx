import type { DecryptedMessage } from '@/lib/supabase/messages'

export default function MessageBubble({ message, isOwn }: { message: DecryptedMessage; isOwn: boolean }) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} px-3 py-1`}>
      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${isOwn ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white' : 'bg-zinc-800 text-zinc-100'}`}>
        <p>{message.text}</p>
      </div>
    </div>
  )
}
