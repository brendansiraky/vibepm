import { useState } from 'react'
import type { TodoItem } from '../types'

interface TodoListProps {
  todos: TodoItem[]
  onTodosChange: (todos: TodoItem[]) => void
}

export function TodoList({ todos, onTodosChange }: TodoListProps) {
  const [newTodo, setNewTodo] = useState('')

  const addTodo = () => {
    if (!newTodo.trim()) return
    const todo: TodoItem = {
      id: crypto.randomUUID(),
      text: newTodo.trim(),
      completed: false,
      createdAt: Date.now(),
    }
    onTodosChange([todo, ...todos])
    setNewTodo('')
  }

  const toggleTodo = (id: string) => {
    onTodosChange(
      todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    )
  }

  const deleteTodo = (id: string) => {
    onTodosChange(todos.filter(todo => todo.id !== id))
  }

  const clearCompleted = () => {
    onTodosChange(todos.filter(todo => !todo.completed))
  }

  const completedCount = todos.filter(t => t.completed).length
  const activeCount = todos.length - completedCount

  return (
    <div className="todo-list">
      <div className="todo-header">
        <h2>Quick Tasks</h2>
        <span className="todo-count">{activeCount} active</span>
      </div>

      <div className="todo-input-wrapper">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTodo()}
          placeholder="Add a quick task..."
          className="todo-input"
        />
      </div>

      <div className="todo-items">
        {todos.map(todo => (
          <div
            key={todo.id}
            className={`todo-item ${todo.completed ? 'completed' : ''}`}
          >
            <label className="todo-checkbox-wrapper">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                className="todo-checkbox"
              />
              <span className="checkmark"></span>
            </label>
            <span className="todo-text">{todo.text}</span>
            <button
              className="todo-delete"
              onClick={() => deleteTodo(todo.id)}
              aria-label="Delete todo"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {completedCount > 0 && (
        <button className="clear-completed" onClick={clearCompleted}>
          Clear {completedCount} completed
        </button>
      )}
    </div>
  )
}
