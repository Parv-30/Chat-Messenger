'use client'
import { useState } from 'react'
import type { Note } from '@/lib/supabase/notes'

export default function NoteEditor({
  note, onSave, onDelete, onClose,
}: {
  note: Note | null
  onSave: (title: string, body: string) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')

  return (
    <div className="p-4 flex flex-col gap-3">
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="border rounded p-2 font-medium" />
      <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Note..." rows={8} className="border rounded p-2" />
      <div className="flex gap-2">
        <button onClick={() => onSave(title, body)} className="bg-black text-white rounded p-2 flex-1">Save</button>
        {onDelete && <button onClick={onDelete} className="bg-red-100 text-red-700 rounded p-2">Delete</button>}
        <button onClick={onClose} className="border rounded p-2">Close</button>
      </div>
    </div>
  )
}
