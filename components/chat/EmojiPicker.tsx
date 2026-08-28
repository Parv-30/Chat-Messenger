'use client'
import Picker from 'emoji-picker-react'

export default function EmojiPicker({ onSelect, onClose }: { onSelect: (emoji: string) => void; onClose: () => void }) {
  return (
    <div className="absolute bottom-16 right-3 z-10">
      <Picker onEmojiClick={(data) => { onSelect(data.emoji); onClose() }} />
    </div>
  )
}
