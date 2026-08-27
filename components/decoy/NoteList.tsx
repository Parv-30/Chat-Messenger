'use client'
import type { Note } from '@/lib/supabase/notes'

export default function NoteList({ notes, onSelect }: { notes: Note[]; onSelect: (n: Note) => void }) {
  return (
    <ul className="divide-y">
      {notes.map(note => (
        <li key={note.id} onClick={() => onSelect(note)} className="p-3 cursor-pointer hover:bg-gray-50">
          <p className="font-medium">{note.title}</p>
          <p className="text-sm text-gray-500 truncate">{note.body}</p>
        </li>
      ))}
    </ul>
  )
}
