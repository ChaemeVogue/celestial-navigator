import { describe, expect, it } from 'vitest'
import type { Observation } from '../api/types'
import { guideNotesFor, loadObservations, saveObservations } from './observations'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, v),
  }
}

const note: Observation = {
  id: 'obs-1',
  author: 'you',
  targetId: 'm16',
  targetName: 'Pillars of Creation',
  ra: 274.7125,
  dec: -13.835,
  text: 'Dark lanes look thinner in D6.',
  createdAt: '2026-11-16T12:00:00Z',
}

describe('observations', () => {
  it('round-trips notes through storage', () => {
    const storage = memoryStorage()
    saveObservations([note], storage)
    expect(loadObservations(storage)).toEqual([note])
  })

  it('starts empty when storage is empty, corrupt, or missing', () => {
    const storage = memoryStorage()
    expect(loadObservations(storage)).toEqual([])
    storage.setItem('celestial-navigator:observations', '{not json')
    expect(loadObservations(storage)).toEqual([])
    expect(loadObservations(undefined)).toEqual([])
  })

  it('finds field guide notes by target', () => {
    expect(guideNotesFor('barnard').length).toBeGreaterThan(0)
    expect(guideNotesFor('barnard').every((n) => n.author === 'guide')).toBe(true)
    expect(guideNotesFor('nowhere')).toEqual([])
  })
})
