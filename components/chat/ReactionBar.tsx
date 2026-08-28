import type { DecryptedReaction } from '@/lib/supabase/reactions'

export default function ReactionBar({ reactions, onAdd }: { reactions: DecryptedReaction[]; onAdd: (emoji: string) => void }) {
  const quickEmojis = ['❤️', '😂', '😍', '👍']
  return (
    <div className="flex gap-1 items-center mt-1">
      {reactions.map(r => <span key={r.id} className="text-sm">{r.emoji}</span>)}
      <div className="flex gap-1 opacity-0 hover:opacity-100 transition-opacity">
        {quickEmojis.map(e => (
          <button key={e} onClick={() => onAdd(e)} className="text-xs">{e}</button>
        ))}
      </div>
    </div>
  )
}
