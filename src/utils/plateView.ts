import type { Pass, PlateSnapshot } from '../api/types'
import type { Comparison } from '../hooks/useExplorer'

// The plate as it is right now, in a form a note can keep. null in the Spectral view (not saved
// yet) and before the passes have loaded.
export function snapshotPlate(
  view: 'blink' | 'difference' | 'spectral',
  passes: Pass[],
  passIndex: number,
  band: string | null, // null = colour composite (also when the target has no single bands)
  comparison: Comparison | null, // what the Difference view shows, when it's on
): PlateSnapshot | null {
  if (view === 'difference' && comparison) {
    const from = passes[comparison.from]
    const to = passes[comparison.to]
    if (!from || !to) return null
    return { mode: 'difference', fromPassId: from.id, toPassId: to.id, band: comparison.band }
  }
  if (view !== 'blink') return null
  const pass = passes[passIndex]
  return pass ? { mode: 'blink', passId: pass.id, band } : null
}

// "Pass II · D3", "Pass I · Colour", "Difference · Pass I → Pass II · D6". null if the passes
// it names aren't loaded (another target's note, say).
export function describePlate(plate: PlateSnapshot, passes: Pass[]): string | null {
  const label = (id: string) => passes.find((p) => p.id === id)?.label
  if (plate.mode === 'difference') {
    const from = label(plate.fromPassId)
    const to = label(plate.toPassId)
    return from && to ? `Difference · ${from} → ${to} · ${plate.band}` : null
  }
  const pass = label(plate.passId)
  return pass ? `${pass} · ${plate.band ?? 'Colour'}` : null
}

export type PlateSettings =
  | { view: 'blink'; passIndex: number; band: string | null }
  | { view: 'difference'; comparison: Comparison }

// How to put the plate back the way a note saw it, with this target's passes. If part of it
// can't be shown (a pass that's gone, a band that visit doesn't have), it falls back to the
// nearest thing: a Difference without images becomes a blink of the earlier pass in colour, and
// a missing band becomes the colour composite. null if none of it can be found.
export function resolvePlate(plate: PlateSnapshot, passes: Pass[]): PlateSettings | null {
  const index = (id: string) => passes.findIndex((p) => p.id === id)
  const hasBand = (i: number, band: string) => Boolean(passes[i]?.bandImageUrls?.[band])

  if (plate.mode === 'difference') {
    const from = index(plate.fromPassId)
    const to = index(plate.toPassId)
    if (from >= 0 && to >= 0 && hasBand(from, plate.band) && hasBand(to, plate.band)) {
      return { view: 'difference', comparison: { from, to, band: plate.band } }
    }
    const fallback = from >= 0 ? from : to
    return fallback >= 0 ? { view: 'blink', passIndex: fallback, band: null } : null
  }

  const at = index(plate.passId)
  if (at < 0) return null
  const band = plate.band && hasBand(at, plate.band) ? plate.band : null
  return { view: 'blink', passIndex: at, band }
}
