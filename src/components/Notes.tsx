import { useState, useEffect, useRef } from 'react'
import type { Note } from '../types'

interface NotesProps {
  note: Note
  onNoteChange: (note: Note) => void
}

export function Notes({ note, onNoteChange }: NotesProps) {
  const [content, setContent] = useState(note.content)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const saveTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    setContent(note.content)
  }, [note.content])

  const handleChange = (value: string) => {
    setContent(value)

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = window.setTimeout(() => {
      onNoteChange({
        ...note,
        content: value,
        updatedAt: Date.now(),
      })
    }, 500)
  }

  const formatDate = (timestamp: number) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  return (
    <div className="notes-panel">
      <div className="notes-header">
        <h2>Notes</h2>
        <div className="notes-meta">
          <span className="word-count">{wordCount} words</span>
          {note.updatedAt > 0 && (
            <span className="last-saved">Saved {formatDate(note.updatedAt)}</span>
          )}
        </div>
      </div>
      <div className="notes-body">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Write your thoughts, ideas, meeting notes..."
          className="notes-textarea"
          spellCheck={false}
        />
      </div>
    </div>
  )
}
