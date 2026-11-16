import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { OBSERVATION_TAGS } from '../api/types'
import type { Observation, ObservationTag, Target } from '../api/types'
import { useObservations } from '../hooks/useObservations'
import { formatDec, formatRA } from '../utils/coords'
import { formatDate } from '../utils/dates'
import { guideNotesFor } from '../utils/observations'
import { scrollToSection } from '../utils/scroll'
import './ObservationLog.css'

// How long the button says "Recorded", and Share says "Link copied"
const FLASH_MS = 1500
// How long a deleted note can be brought back
const UNDO_MS = 5000
// A note reads "Just now" for its first minute, then shows its date
const JUST_NOW_MS = 60_000

type Props = {
  target: Target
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
export default function ObservationLog({ target }: Props) {
  const { notes, add, update, remove, restore } = useObservations()
  const [text, setText] = useState('')
  const [tag, setTag] = useState<ObservationTag | null>(null)
  const [error, setError] = useState('')
  // Spoken by screen readers only; everyone else sees feedback where they're looking
  const [status, setStatus] = useState('')
  const [recorded, flashRecorded] = useFlash(FLASH_MS)
  // The note just deleted, shown as an Undo line in its place for a few seconds
  const [deleted, setDeleted] = useState<Observation | null>(null)

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => setDeleted(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [deleted])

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
    add(target, trimmed, tag ?? undefined)
    setText('')
    setTag(null)
    flashRecorded()
    setStatus('Observation recorded.')
  }

  const del = (note: Observation) => {
    remove(note.id)
    setDeleted(note)
    setStatus('Observation deleted. Undo is available for a few seconds.')
  }

  const undo = () => {
    if (!deleted) return
    restore(deleted)
    setDeleted(null)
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
        </div>
        <label className="visually-hidden" htmlFor="log-text">
          Your observation
        </label>
        <textarea
          id="log-text"
          className="log__input"
          rows={3}
          value={text}
          placeholder="What did you notice? A shift, a colour, something that vanished…"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'log-error' : undefined}
          onChange={(e) => {
            setText(e.target.value)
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
            <Entry key={n.id} note={n} onShare={share} />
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
              <div key="undo" className="log__entry log__undo">
                <span>Observation deleted</span>·
                <button type="button" onClick={undo}>
                  Undo
                </button>
              </div>
            ) : (
              <Entry key={n.id} note={n} onShare={share} onUpdate={update} onDelete={del} />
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
  onShare: (note: Observation) => Promise<boolean>
  onUpdate?: (id: string, text: string) => void
  onDelete?: (note: Observation) => void
}

function Entry({ note, onShare, onUpdate, onDelete }: EntryProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [copied, flashCopied] = useFlash(FLASH_MS)
  const justNow = useJustNow(note.createdAt)
  const editing = draft !== null

  const save = () => {
    const trimmed = draft?.trim()
    if (trimmed) onUpdate?.(note.id, trimmed)
    setDraft(null)
  }

  return (
    <article className="log__entry">
      <div className="log__meta">
        {note.author === 'you' && (
          <span className={justNow ? 'log__just-now' : undefined}>
            {justNow ? 'Just now' : formatDate(note.createdAt)}
          </span>
        )}
        {note.tag && <span className="log__tag log__tag--static">{note.tag}</span>}
      </div>

      {editing ? (
        <textarea
          className="log__input log__input--edit"
          rows={3}
          value={draft}
          aria-label="Edit observation"
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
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
            <button
              type="button"
              className="log__view"
              onClick={() => scrollToSection('instrument')}
            >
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
                  <button type="button" onClick={() => onDelete(note)}>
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
