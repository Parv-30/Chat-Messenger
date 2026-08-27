import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockNotes: any[] = []

vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: (_c: string, ownerId: string) => ({
          order: async () => ({ data: mockNotes.filter(n => n.owner_id === ownerId), error: null }),
        }),
      }),
      insert: (row: any) => ({
        select: () => ({
          single: async () => {
            const record = { id: `note-${mockNotes.length + 1}`, created_at: new Date().toISOString(), ...row }
            mockNotes.push(record)
            return { data: record, error: null }
          },
        }),
      }),
    }),
  },
}))

import { listNotes, createNote } from '@/lib/supabase/notes'

beforeEach(() => { mockNotes.length = 0 })

describe('notes', () => {
  it('creates and lists notes for an owner', async () => {
    await createNote('owner-1', 'Groceries', 'Milk, eggs, bread')
    const notes = await listNotes('owner-1')
    expect(notes).toHaveLength(1)
    expect(notes[0].title).toBe('Groceries')
  })
})
