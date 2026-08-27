import { supabase } from './client'

export interface Note { id: string; title: string; body: string; createdAt: string }

function toNote(row: any): Note {
  return { id: row.id, title: row.title, body: row.body, createdAt: row.created_at }
}

export async function listNotes(ownerId: string): Promise<Note[]> {
  const { data, error } = await supabase.from('notes').select('*').eq('owner_id', ownerId).order('created_at')
  if (error) throw error
  return (data ?? []).map(toNote)
}

export async function createNote(ownerId: string, title: string, body: string): Promise<Note> {
  const { data, error } = await supabase.from('notes').insert({ owner_id: ownerId, title, body }).select().single()
  if (error) throw error
  return toNote(data)
}

export async function updateNote(id: string, title: string, body: string): Promise<void> {
  const { error } = await supabase.from('notes').update({ title, body, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase.from('notes').delete().eq('id', id)
  if (error) throw error
}

export async function seedDefaultNotes(ownerId: string): Promise<void> {
  await createNote(ownerId, 'Grocery list', 'Milk, eggs, bread, coffee')
  await createNote(ownerId, 'Reminder', "Don't forget mom's birthday next month")
  await createNote(ownerId, 'Ideas', 'Weekend trip? Check the weather first.')
}
