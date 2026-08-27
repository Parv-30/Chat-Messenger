'use client'
import { useEffect, useState } from 'react'
import { listNotes, createNote, updateNote, deleteNote, type Note } from '@/lib/supabase/notes'
import NoteList from './NoteList'
import NoteEditor from './NoteEditor'

export default function NotesApp({ ownerId }: { ownerId: string }) {
  const [notes, setNotes] = useState<Note[]>([])
  const [selected, setSelected] = useState<Note | null>(null)
  const [creating, setCreating] = useState(false)

  async function refresh() {
    setNotes(await listNotes(ownerId))
  }

  useEffect(() => { refresh() }, [ownerId])

  return (
    <div className="max-w-md mx-auto">
      <div className="flex justify-between items-center p-4">
        <h1 className="text-xl font-semibold">Notes</h1>
        <button onClick={() => setCreating(true)} className="bg-black text-white rounded px-3 py-1">+ New</button>
      </div>
      {(selected || creating) ? (
        <NoteEditor
          note={selected}
          onSave={async (title, body) => {
            if (selected) await updateNote(selected.id, title, body)
            else await createNote(ownerId, title, body)
            setSelected(null); setCreating(false); await refresh()
          }}
          onDelete={selected ? async () => { await deleteNote(selected.id); setSelected(null); await refresh() } : undefined}
          onClose={() => { setSelected(null); setCreating(false) }}
        />
      ) : (
        <NoteList notes={notes} onSelect={setSelected} />
      )}
    </div>
  )
}
