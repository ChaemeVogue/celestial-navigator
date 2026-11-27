import { useCallback, useEffect, useRef, useState } from 'react'
import type { AnimationEvent, FormEvent, ReactNode } from 'react'
import { OBSERVATION_TAGS } from '../api/types'
import type { Observation, ObservationTag, Pass, PlateSnapshot, Target } from '../api/types'
import { useObservations } from '../hooks/useObservations'
import NoteInput, { NOTE_MAX } from './NoteInput'
import { formatDec, formatRA } from '../utils/coords'
import { formatDate } from '../utils/dates'
import { guideNotesFor } from '../utils/observations'
import { describePlate } from '../utils/plateView'
import './ObservationLog.css'

// How long the button says "Recorded", and Share says "Link copied"
const FLASH_MS = 1500
// How long a deleted note can be brought back
const UNDO_MS = 5000
// A note reads "Just now" for its first minute, then shows its date
const JUST_NOW_MS = 60_000
// Matches the fade-out on .log__entry--leaving
const LEAVE_MS = 220

type Appear = 'added' | 'restored'

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

type Props = {
  target: Target
  passes: Pass[]
  plate: PlateSnapshot | null // what's on the plate now; null in Spectral or while loading
  onViewPlate: (plate?: PlateSnapshot) => void // shows a note's view (or just the plate)
}

// True for a moment after trigger() is called
function useFlash(ms: number): [boolean, () => void] {
  const [on, setOn] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const trigger = useCallback(() => {
    clearTimeout(timer.current)
    setOn(true)
    timer.current = setTimeout(() => setOn(false), ms)
  }, [ms])
  return [on, trigger]
}

// A field journal for the target on the plate: an always-open form, the field guide's notes,
// then the user's own (newest first). Each note keeps the target and position it was written at.
export default function ObservationLog({ target, passes, plate, onViewPlate }: Props) {
  const { notes, add, update, remove, restore } = useObservations()
  const [text, setText] = useState('')
  const [tag, setTag] = useState<ObservationTag | null>(null)
  const [error, setError] = useState('')
  // Spoken by screen readers only; everyone else sees feedback where they're looking
  const [status, setStatus] = useState('')
  const [recorded, flashRecorded] = useFlash(FLASH_MS)
  // The note just deleted, shown as an Undo line in its place for a few seconds
  const [deleted, setDeleted] = useState<Observation | null>(null)
  // The Undo line fading and closing up once its time is over
  const [undoClosing, setUndoClosing] = useState(false)
  // Notes added or brought back this visit ink in; everything else just appears
  const [appeared, setAppeared] = useState<Record<string, Appear>>({})

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => {
      if (prefersReducedMotion()) setDeleted(null)
      else setUndoClosing(true)
    }, UNDO_MS)
    return () => clearTimeout(timer)
  }, [deleted])

  const undoClosed = (e: AnimationEvent) => {
    if (e.target !== e.currentTarget || e.animationName !== 'log-close') return
    setDeleted(null)
    setUndoClosing(false)
  }

  const plateLabel = plate && describePlate(plate, passes)
  const guide = guideNotesFor(target.id)
  const mine = notes.filter((n) => n.targetId === target.id)
  // Where the Undo line sits: in the deleted note's old place (notes are newest first)
  const rows: (Observation | 'undo')[] = [...mine]
  if (deleted) {
    const at = rows.findIndex((n) => n !== 'undo' && n.createdAt < deleted.createdAt)
    rows.splice(at === -1 ? rows.length : at, 0, 'undo')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      setError('Write what you noticed first.')
      return
    }
    const id = add(target, trimmed, tag ?? undefined, plate)
    setAppeared((a) => ({ ...a, [id]: 'added' }))
    setText('')
    setTag(null)
    flashRecorded()
    setStatus('Observation recorded.')
  }

  const del = (note: Observation) => {
    remove(note.id)
    setDeleted(note)
    setUndoClosing(false)
    setStatus('Observation deleted. Undo is available for a few seconds.')
  }

  const undo = () => {
    if (!deleted) return
    restore(deleted)
    setAppeared((a) => ({ ...a, [deleted.id]: 'restored' }))
    setDeleted(null)
    setUndoClosing(false)
    setStatus('Observation restored.')
  }

  const share = async (note: Observation): Promise<boolean> => {
    const query = note.targetId.startsWith('spot_')
      ? `ra=${note.ra.toFixed(5)}&dec=${note.dec.toFixed(5)}`
      : `target=${encodeURIComponent(note.targetId)}`
    const url = `${window.location.origin}${window.location.pathname}?${query}`
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied.')
      return true
    } catch {
      setStatus('Couldn’t copy the link.')
      return false
    }
  }

  return (
    <section id="log" className="log panel" aria-labelledby="log-heading">
      <h2 id="log-heading" className="panel-heading">
        Observation Log · {target.name}
      </h2>

      <form className="log__form" onSubmit={submit}>
        <div className="log__context">
          <span className="log__label">Recording at</span>
          <span className="log__chip">{target.name}</span>
          <span className="log__chip">{formatRA(target.ra)}</span>
          <span className="log__chip">{formatDec(target.dec)}</span>
          {plateLabel && <span className="log__chip">{plateLabel}</span>}
        </div>
        <label className="visually-hidden" htmlFor="log-text">
          Your observation
        </label>
        <NoteInput
          id="log-text"
          value={text}
          placeholder="What did you notice? A shift, a colour, something that vanished…"
          errorId={error ? 'log-error' : undefined}
          onChange={(value) => {
            setText(value)
            setError('')
          }}
        />
        {error && (
          <p id="log-error" className="log__error">
            {error}
          </p>
        )}
        <div className="log__form-foot">
          <div className="log__tags" role="group" aria-label="Tag (optional)">
            {OBSERVATION_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                className="log__tag"
                aria-pressed={tag === t}
                onClick={() => setTag(tag === t ? null : t)}
              >
                {t}
              </button>
            ))}
          </div>
          <button type="submit" className={`log__submit${recorded ? ' log__submit--done' : ''}`}>
            {recorded ? '✓ Recorded' : '+ Add observation'}
          </button>
        </div>
      </form>

      {guide.length > 0 && (
        <div className="log__guide">
          <p className="log__guide-label">✦ Field guide</p>
          {guide.map((n) => (
            <Slot key={n.id}>
              <Entry note={n} passes={passes} onShare={share} onViewPlate={onViewPlate} />
            </Slot>
          ))}
          <hr className="log__rule" />
        </div>
      )}

      <div className="log__mine">
        {rows.length === 0 ? (
          <p className="log__empty">Your observations of {target.name} will appear here.</p>
        ) : (
          rows.map((n) =>
            n === 'undo' ? (
              <Slot key="undo" closing={undoClosing} onAnimationEnd={undoClosed}>
                <div className="log__entry log__undo">
                  <span>Observation deleted</span>·
                  <button type="button" onClick={undo}>
                    Undo
                  </button>
                </div>
              </Slot>
            ) : (
              <Slot key={n.id} opening={appeared[n.id] === 'added'}>
                <Entry
                  note={n}
                  passes={passes}
                  appear={appeared[n.id]}
                  onShare={share}
                  onViewPlate={onViewPlate}
                  onUpdate={update}
                  onDelete={del}
                />
              </Slot>
            ),
          )
        )}
      </div>

      <p className="visually-hidden" role="status">
        {status}
      </p>
    </section>
  )
}

type SlotProps = {
  children: ReactNode
  opening?: boolean // room opens for it (a new note)
  closing?: boolean // fades and closes up (an Undo line whose time is over)
  onAnimationEnd?: (e: AnimationEvent) => void
}

// Wraps each row so its height can open from nothing or close to nothing. A new note's slot,
// once open, scrolls into view if it's off screen.
function Slot({ children, opening, closing, onAnimationEnd }: SlotProps) {
  const ref = useRef<HTMLDivElement>(null)
  const cls = ['log__slot', opening && 'log__slot--open', closing && 'log__slot--closing']

  const reveal = (smooth: boolean) =>
    ref.current?.scrollIntoView({ block: 'nearest', behavior: smooth ? 'smooth' : 'auto' })

  // Without motion there's no opening animation to wait for
  useEffect(() => {
    if (opening && prefersReducedMotion()) reveal(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the slot first appears
  }, [])

  const animationEnd = (e: AnimationEvent) => {
    if (opening && e.target === e.currentTarget && e.animationName === 'log-open') reveal(true)
    onAnimationEnd?.(e)
  }

  return (
    <div ref={ref} className={cls.filter(Boolean).join(' ')} onAnimationEnd={animationEnd}>
      <div className="log__slot-inner">{children}</div>
    </div>
  )
}

// "Just now" for a note's first minute, then its date
function ageOf(createdAt: string): number {
  return Date.now() - new Date(createdAt).getTime()
}

function useJustNow(createdAt: string): boolean {
  const [fresh, setFresh] = useState(() => {
    const age = ageOf(createdAt)
    return age >= 0 && age < JUST_NOW_MS
  })
  useEffect(() => {
    if (!fresh) return
    const wait = Math.max(0, JUST_NOW_MS - ageOf(createdAt))
    const timer = setTimeout(() => setFresh(false), wait)
    return () => clearTimeout(timer)
  }, [fresh, createdAt])
  return fresh
}

type EntryProps = {
  note: Observation
  passes: Pass[]
  appear?: Appear
  onShare: (note: Observation) => Promise<boolean>
  onViewPlate: (plate?: PlateSnapshot) => void
  onUpdate?: (id: string, text: string) => void
  onDelete?: (note: Observation) => void
}

function Entry({ note, passes, appear, onShare, onViewPlate, onUpdate, onDelete }: EntryProps) {
  const [draft, setDraft] = useState<string | null>(null)
  // Fading out before it's removed
  const [leaving, setLeaving] = useState(false)
  const [copied, flashCopied] = useFlash(FLASH_MS)
  const justNow = useJustNow(note.createdAt)
  const editing = draft !== null
  const plateLabel = note.plate && describePlate(note.plate, passes)

  const save = () => {
    const trimmed = draft?.trim()
    // A note saved before the limit existed has to be trimmed first (the counter says so)
    if (trimmed && trimmed.length > NOTE_MAX) return
    if (trimmed) onUpdate?.(note.id, trimmed)
    setDraft(null)
  }

  const startDelete = () => {
    if (!onDelete) return
    if (prefersReducedMotion()) return onDelete(note)
    setLeaving(true)
    setTimeout(() => onDelete(note), LEAVE_MS)
  }

  const cls = [
    'log__entry',
    appear === 'added' && 'log__entry--ink',
    appear === 'restored' && 'log__entry--restored',
    leaving && 'log__entry--leaving',
  ]

  return (
    <article className={cls.filter(Boolean).join(' ')}>
      <div className="log__meta">
        {note.author === 'you' && (
          <span className={justNow ? 'log__just-now' : undefined}>
            {justNow ? 'Just now' : formatDate(note.createdAt)}
          </span>
        )}
        {note.author === 'you' && plateLabel && <span aria-hidden="true">·</span>}
        {plateLabel && <span>{plateLabel}</span>}
        {note.tag && <span className="log__tag log__tag--static">{note.tag}</span>}
      </div>

      {editing ? (
        <NoteInput
          className="log__input--edit"
          value={draft}
          label="Edit observation"
          autoFocus
          onChange={setDraft}
        />
      ) : (
        <p className="log__note">{note.text}</p>
      )}

      <div className="log__actions">
        {editing ? (
          <span className="log__minor">
            <button type="button" onClick={save}>
              Save
            </button>
            ·
            <button type="button" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </span>
        ) : (
          <>
            <button type="button" className="log__view" onClick={() => onViewPlate(note.plate)}>
              View plate →
            </button>
            <span className="log__minor">
              <button
                type="button"
                onClick={() => void onShare(note).then((ok) => ok && flashCopied())}
              >
                {copied ? 'Link copied' : 'Share'}
              </button>
              {onUpdate && (
                <>
                  ·
                  <button type="button" onClick={() => setDraft(note.text)}>
                    Edit
                  </button>
                </>
              )}
              {onDelete && (
                <>
                  ·
                  <button type="button" onClick={startDelete} disabled={leaving}>
                    Delete
                  </button>
                </>
              )}
            </span>
          </>
        )}
      </div>
    </article>
  )
}
