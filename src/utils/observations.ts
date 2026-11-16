import type { Observation } from '../api/types'
import fieldGuide from '../api/mock/fieldGuide.json'

// The user's own notes live in this browser only (localStorage), in the same shape a backend
// would store, so moving them to a server later changes only load/save.
const STORAGE_KEY = 'celestial-navigator:observations'

const GUIDE = fieldGuide.notes as Observation[]

export function guideNotesFor(targetId: string): Observation[] {
  return GUIDE.filter((n) => n.targetId === targetId)
}

// Storage can be missing, full, or blocked (private windows, sandboxed embeds): the log
// then works for the visit and simply isn't remembered.
export function loadObservations(
  storage: Storage | undefined = globalThis.localStorage,
): Observation[] {
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as Observation[]) : []
  } catch {
    return []
  }
}

export function saveObservations(
  notes: Observation[],
  storage: Storage | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(notes))
  } catch {
    // see loadObservations
  }
}

export function newObservationId(): string {
  return `obs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
