import { useCallback, useEffect, useState } from 'react'
import type { Observation, ObservationTag, PlateSnapshot, Target } from '../api/types'
import { loadObservations, newObservationId, saveObservations } from '../utils/observations'

// The user's notes across every target, remembered in this browser
export function useObservations() {
  const [notes, setNotes] = useState<Observation[]>(() => loadObservations())

  useEffect(() => saveObservations(notes), [notes])

  // Returns the new note's id
  const add = useCallback(
    (target: Target, text: string, tag?: ObservationTag, plate?: PlateSnapshot | null): string => {
      const note: Observation = {
        id: newObservationId(),
        author: 'you',
        targetId: target.id,
        targetName: target.name,
        ra: target.ra,
        dec: target.dec,
        text,
        ...(tag && { tag }),
        createdAt: new Date().toISOString(),
        ...(plate && { plate }),
      }
      setNotes((all) => [note, ...all])
      return note.id
    },
    [],
  )

  const update = useCallback((id: string, text: string) => {
    setNotes((all) => all.map((n) => (n.id === id ? { ...n, text } : n)))
  }, [])

  const remove = useCallback((id: string) => {
    setNotes((all) => all.filter((n) => n.id !== id))
  }, [])

  // Puts a deleted note back where it was (notes are kept newest first)
  const restore = useCallback((note: Observation) => {
    setNotes((all) =>
      all.some((n) => n.id === note.id)
        ? all
        : [...all, note].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    )
  }, [])

  return { notes, add, update, remove, restore }
}
