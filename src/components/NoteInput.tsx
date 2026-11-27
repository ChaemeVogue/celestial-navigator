import { useId, useState } from 'react'
import type { ClipboardEvent } from 'react'

// The longest a note can be: room for three to five sentences, not an essay
export const NOTE_MAX = 500
// The counter turns brass when this few characters are left
const NEAR_LIMIT = 20

type Props = {
  value: string
  onChange: (value: string) => void
  id?: string
  label?: string // accessible name when there's no visible <label for={id}>
  placeholder?: string
  autoFocus?: boolean
  errorId?: string // an error message elsewhere that describes this box
  className?: string
}

// A note box with a hard 500-character limit and an always-visible counter. Typing stops at
// the limit; a paste that doesn't fit is cut, and a notice says how much was left out.
export default function NoteInput({
  value,
  onChange,
  id,
  label,
  placeholder,
  autoFocus,
  errorId,
  className,
}: Props) {
  const counterId = useId()
  const noticeId = useId()
  // How many pasted characters didn't fit, from the last paste that was cut
  const [cutBy, setCutBy] = useState(0)

  const paste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const box = e.currentTarget
    const selected = box.selectionEnd - box.selectionStart
    const room = Math.max(0, NOTE_MAX - (value.length - selected))
    const pasted = e.clipboardData.getData('text').length
    // The browser inserts what fits (maxLength); this only reports what didn't
    setCutBy(pasted > room ? pasted - room : 0)
  }

  const length = value.length
  const left = NOTE_MAX - length
  const showNotice = cutBy > 0 && length > 0
  const counterClass =
    left < 0 ? ' log__count--over' : left <= NEAR_LIMIT ? ' log__count--near' : ''
  const describedBy = [errorId, counterId, showNotice && noticeId].filter(Boolean).join(' ')

  return (
    <>
      <textarea
        id={id}
        className={`log__input${className ? ` ${className}` : ''}`}
        rows={3}
        value={value}
        maxLength={NOTE_MAX}
        placeholder={placeholder}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={errorId || left < 0 ? true : undefined}
        autoFocus={autoFocus}
        onPaste={paste}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="log__input-foot">
        <p id={noticeId} className="log__cut" role="status">
          {showNotice &&
            `Your paste was cut off at ${NOTE_MAX} characters. The last ${cutBy.toLocaleString()} didn’t fit, but they’re still on your clipboard.`}
        </p>
        <p id={counterId} className={`log__count${counterClass}`}>
          <span className="visually-hidden">Characters used: </span>
          {length.toLocaleString()} / {NOTE_MAX}
          {left < 0 && ' · trim to save'}
        </p>
      </div>
    </>
  )
}
