export type KanbanStatus = 'todo' | 'in-progress' | 'complete'
export type Priority = 'low' | 'medium' | 'high'

export interface KanbanCard {
  id: string
  title: string
  description?: string
  status: KanbanStatus
  priority: Priority
  createdAt: number
  color?: string
}

export interface TodoItem {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

export interface Note {
  id: string
  content: string
  updatedAt: number
}
