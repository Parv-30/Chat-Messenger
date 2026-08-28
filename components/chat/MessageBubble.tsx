import type { DecryptedMessage } from '@/lib/supabase/messages'
import type { DecryptedReaction } from '@/lib/supabase/reactions'
import ReactionBar from './ReactionBar'

export default function MessageBubble({
  message,
  isOwn,
  reactions = [],
  onReact,
}: {
  message: DecryptedMessage
  isOwn: boolean
  reactions?: DecryptedReaction[]
  onReact?: (emoji: string) => void
}) {
  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} px-3 py-1`}>
      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${isOwn ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white' : 'bg-zinc-800 text-zinc-100'}`}>
        <p>{message.text}</p>
      </div>
      {onReact && <ReactionBar reactions={reactions} onAdd={onReact} />}
    </div>
  )
}
