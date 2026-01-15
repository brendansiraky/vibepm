import { KanbanBoard } from './components/KanbanBoard'
import { TodoList } from './components/TodoList'
import { Notes } from './components/Notes'
import { useLocalStorage } from './hooks/useLocalStorage'
import type { KanbanCard, TodoItem, Note } from './types'
import './index.css'

const DEFAULT_NOTE: Note = {
  id: 'main-note',
  content: '',
  updatedAt: 0,
}

function App() {
  const [cards, setCards] = useLocalStorage<KanbanCard[]>('vibepm-cards', [])
  const [todos, setTodos] = useLocalStorage<TodoItem[]>('vibepm-todos', [])
  const [note, setNote] = useLocalStorage<Note>('vibepm-note', DEFAULT_NOTE)

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          vibe<span>pm</span>
        </h1>
      </header>
      <TodoList todos={todos} onTodosChange={setTodos} />
      <KanbanBoard cards={cards} onCardsChange={setCards} />
      <Notes note={note} onNoteChange={setNote} />
    </div>
  )
}

export default App
