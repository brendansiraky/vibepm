import { useState, useRef } from 'react'
import type { KanbanCard, KanbanStatus, Priority } from '../types'

interface KanbanBoardProps {
  cards: KanbanCard[]
  onCardsChange: (cards: KanbanCard[]) => void
}

const COLUMNS: { id: KanbanStatus; label: string }[] = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'complete', label: 'Complete' },
]

const CARD_COLORS = ['#c9a227', '#6b8e7d', '#b56576', '#7d6b91', '#5c8a97']

const PRIORITY_COLORS: Record<Priority, string> = {
  low: '#6b8e7d',
  medium: '#c9a227',
  high: '#b56576',
}

const PRIORITY_ORDER: Priority[] = ['low', 'medium', 'high']

export function KanbanBoard({ cards, onCardsChange }: KanbanBoardProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<KanbanStatus | null>(null)
  const [dropTarget, setDropTarget] = useState<{ cardId: string; position: 'above' | 'below' } | null>(null)
  const [newCardColumn, setNewCardColumn] = useState<KanbanStatus | null>(null)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [editingCard, setEditingCard] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [newCardPriority, setNewCardPriority] = useState<Priority>('medium')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    setDraggedId(cardId)
    e.dataTransfer.effectAllowed = 'move'
    const target = e.target as HTMLElement
    target.style.opacity = '0.5'
  }

  const handleDragEnd = (e: React.DragEvent) => {
    const target = e.target as HTMLElement
    target.style.opacity = '1'
    setDraggedId(null)
    setDragOverColumn(null)
    setDropTarget(null)
  }

  const handleDragOver = (e: React.DragEvent, status: KanbanStatus) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverColumn(status)
  }

  const handleCardDragOver = (e: React.DragEvent, cardId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (cardId === draggedId) return

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const midpoint = rect.top + rect.height / 2
    const position = e.clientY < midpoint ? 'above' : 'below'

    setDropTarget({ cardId, position })
  }

  const handleDrop = (e: React.DragEvent, status: KanbanStatus) => {
    e.preventDefault()
    if (!draggedId) {
      setDragOverColumn(null)
      setDropTarget(null)
      return
    }

    const draggedCard = cards.find(c => c.id === draggedId)
    if (!draggedCard) return

    // Remove the dragged card from its current position
    const otherCards = cards.filter(c => c.id !== draggedId)
    const updatedDraggedCard = { ...draggedCard, status }

    if (dropTarget) {
      // Insert at specific position relative to target card
      const targetIndex = otherCards.findIndex(c => c.id === dropTarget.cardId)
      if (targetIndex !== -1) {
        const insertIndex = dropTarget.position === 'above' ? targetIndex : targetIndex + 1
        otherCards.splice(insertIndex, 0, updatedDraggedCard)
        onCardsChange(otherCards)
      } else {
        onCardsChange([...otherCards, updatedDraggedCard])
      }
    } else {
      // No specific target, append to end of column
      onCardsChange([...otherCards, updatedDraggedCard])
    }

    setDragOverColumn(null)
    setDropTarget(null)
  }

  const addCard = (status: KanbanStatus) => {
    if (!newCardTitle.trim()) return
    const newCard: KanbanCard = {
      id: crypto.randomUUID(),
      title: newCardTitle.trim(),
      status,
      priority: newCardPriority,
      createdAt: Date.now(),
      color: CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)],
    }
    onCardsChange([...cards, newCard])
    setNewCardTitle('')
    setNewCardColumn(null)
    setNewCardPriority('medium')
  }

  const deleteCard = (id: string) => {
    onCardsChange(cards.filter(card => card.id !== id))
  }

  const startEdit = (card: KanbanCard) => {
    setEditingCard(card.id)
    setEditTitle(card.title)
  }

  const saveEdit = () => {
    if (editingCard && editTitle.trim()) {
      onCardsChange(
        cards.map(card =>
          card.id === editingCard ? { ...card, title: editTitle.trim() } : card
        )
      )
    }
    setEditingCard(null)
    setEditTitle('')
  }

  const cyclePriority = (cardId: string) => {
    onCardsChange(
      cards.map(card => {
        if (card.id !== cardId) return card
        const currentIndex = PRIORITY_ORDER.indexOf(card.priority ?? 'medium')
        const nextIndex = (currentIndex + 1) % PRIORITY_ORDER.length
        return { ...card, priority: PRIORITY_ORDER[nextIndex] }
      })
    )
  }

  const getColumnCards = (status: KanbanStatus) =>
    cards.filter(card => card.status === status)

  return (
    <div className="kanban-board">
      <div className="kanban-header">
        <h2>Board</h2>
      </div>
      <div className="kanban-columns">
        {COLUMNS.map(column => (
          <div
            key={column.id}
            className={`kanban-column ${dragOverColumn === column.id ? 'drag-over' : ''}`}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className="column-header">
              <span className="column-title">{column.label}</span>
              <span className="column-count">{getColumnCards(column.id).length}</span>
            </div>
            <div className="column-cards">
              {getColumnCards(column.id).map(card => (
                <div
                  key={card.id}
                  className={`kanban-card ${draggedId === card.id ? 'dragging' : ''} ${dropTarget?.cardId === card.id ? `drop-${dropTarget.position}` : ''}`}
                  draggable={editingCard !== card.id}
                  onDragStart={(e) => handleDragStart(e, card.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleCardDragOver(e, card.id)}
                  onDragLeave={() => setDropTarget(null)}
                  style={{ '--card-accent': card.color } as React.CSSProperties}
                >
                  {editingCard === card.id ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onBlur={saveEdit}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit()
                        if (e.key === 'Escape') {
                          setEditingCard(null)
                          setEditTitle('')
                        }
                      }}
                      className="card-edit-input"
                      autoFocus
                    />
                  ) : (
                    <>
                      <button
                        className="priority-dot"
                        style={{ backgroundColor: PRIORITY_COLORS[card.priority ?? 'medium'] }}
                        onClick={() => cyclePriority(card.id)}
                        title={`Priority: ${card.priority ?? 'medium'} (click to change)`}
                        aria-label={`Priority: ${card.priority ?? 'medium'}`}
                      />
                      <span
                        className="card-title"
                        onDoubleClick={() => startEdit(card)}
                      >
                        {card.title}
                      </span>
                      <button
                        className="card-delete"
                        onClick={() => deleteCard(card.id)}
                        aria-label="Delete card"
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
              ))}
              {newCardColumn === column.id ? (
                <div className="new-card-form">
                  <input
                    ref={inputRef}
                    type="text"
                    value={newCardTitle}
                    onChange={(e) => setNewCardTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addCard(column.id)
                      if (e.key === 'Escape') {
                        setNewCardColumn(null)
                        setNewCardTitle('')
                        setNewCardPriority('medium')
                      }
                    }}
                    onBlur={() => {
                      if (!newCardTitle.trim()) {
                        setNewCardColumn(null)
                        setNewCardPriority('medium')
                      }
                    }}
                    placeholder="Enter task..."
                    className="new-card-input"
                    autoFocus
                  />
                  <div className="priority-selector">
                    {PRIORITY_ORDER.map(p => (
                      <button
                        key={p}
                        className={`priority-option ${newCardPriority === p ? 'selected' : ''}`}
                        style={{ '--priority-color': PRIORITY_COLORS[p] } as React.CSSProperties}
                        onClick={() => setNewCardPriority(p)}
                        type="button"
                      >
                        <span className="priority-dot-small" />
                        {p}
                      </button>
                    ))}
                  </div>
                  <div className="new-card-actions">
                    <button onClick={() => addCard(column.id)} className="btn-add">Add</button>
                    <button
                      onClick={() => {
                        setNewCardColumn(null)
                        setNewCardTitle('')
                        setNewCardPriority('medium')
                      }}
                      className="btn-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="add-card-btn"
                  onClick={() => setNewCardColumn(column.id)}
                >
                  + Add task
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
