import { describe, expect, it } from 'vitest'
import type { Pass, PlateSnapshot } from '../api/types'
import { describePlate, resolvePlate, snapshotPlate } from './plateView'

const pass = (n: number, label: string, bands = ['D1', 'D3', 'D6']): Pass => ({
  id: `t-pass-${n}`,
  label,
  date: '2025-01-01T00:00:00Z',
  imageUrl: `/p${n}.png`,
  bandImageUrls: Object.fromEntries(bands.map((b) => [b, `/p${n}-${b}.png`])),
})

const passes = [pass(1, 'Pass I'), pass(2, 'Short visit', ['D3']), pass(3, 'Pass II')]

describe('snapshotPlate', () => {
  it('keeps the pass and band in Blink', () => {
    expect(snapshotPlate('blink', passes, 2, 'D1', null)).toEqual({
      mode: 'blink',
      passId: 't-pass-3',
      band: 'D1',
    })
  })

  it('keeps both passes and the band in Difference', () => {
    expect(snapshotPlate('difference', passes, 0, null, { from: 0, to: 2, band: 'D6' })).toEqual({
      mode: 'difference',
      fromPassId: 't-pass-1',
      toPassId: 't-pass-3',
      band: 'D6',
    })
  })

  it('keeps nothing in Spectral or before passes load', () => {
    expect(snapshotPlate('spectral', passes, 0, null, null)).toBeNull()
    expect(snapshotPlate('blink', [], 0, null, null)).toBeNull()
  })
})

describe('describePlate', () => {
  it('names the view in words', () => {
    expect(describePlate({ mode: 'blink', passId: 't-pass-1', band: null }, passes)).toBe(
      'Pass I · Colour',
    )
    expect(
      describePlate(
        { mode: 'difference', fromPassId: 't-pass-1', toPassId: 't-pass-3', band: 'D3' },
        passes,
      ),
    ).toBe('Difference · Pass I → Pass II · D3')
  })

  it('says nothing when the passes are unknown', () => {
    expect(describePlate({ mode: 'blink', passId: 'other-pass-1', band: 'D1' }, passes)).toBeNull()
  })
})

describe('resolvePlate', () => {
  it('puts a Blink view back', () => {
    expect(resolvePlate({ mode: 'blink', passId: 't-pass-3', band: 'D6' }, passes)).toEqual({
      view: 'blink',
      passIndex: 2,
      band: 'D6',
    })
  })

  it('falls back to colour when that visit lacks the band', () => {
    expect(resolvePlate({ mode: 'blink', passId: 't-pass-2', band: 'D1' }, passes)).toEqual({
      view: 'blink',
      passIndex: 1,
      band: null,
    })
  })

  it('puts a Difference view back', () => {
    const plate: PlateSnapshot = {
      mode: 'difference',
      fromPassId: 't-pass-1',
      toPassId: 't-pass-3',
      band: 'D1',
    }
    expect(resolvePlate(plate, passes)).toEqual({
      view: 'difference',
      comparison: { from: 0, to: 2, band: 'D1' },
    })
  })

  it('falls back to a blink of the earlier pass when the Difference can’t be made', () => {
    const plate: PlateSnapshot = {
      mode: 'difference',
      fromPassId: 't-pass-1',
      toPassId: 't-pass-2',
      band: 'D1',
    }
    expect(resolvePlate(plate, passes)).toEqual({
      view: 'blink',
      passIndex: 0,
      band: null,
    })
  })

  it('gives up when the passes are gone', () => {
    expect(resolvePlate({ mode: 'blink', passId: 'gone', band: null }, passes)).toBeNull()
  })
})
