import { useEffect, useState } from 'react'
import {
  clearCompleted,
  countRemaining,
  createTask,
  filterTasks,
  loadTasks,
  removeTask,
  saveTasks,
  toggleTask,
} from './lib/todo'
import './App.css'

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: 'Chưa xong' },
  { key: 'done', label: 'Đã xong' },
]

export default function App() {
  const [tasks, setTasks] = useState(() => loadTasks())
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const task = createTask(title)
      setTasks((prev) => [...prev, task])
      setTitle('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  const visibleTasks = filterTasks(tasks, filter)
  const remaining = countRemaining(tasks)
  const completedCount = tasks.length - remaining
  const trimmedLength = title.trim().length

  return (
    <main className="todo-app">
      <h1>Quản lý công việc · IE104</h1>

      <form className="todo-form" onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <div className="label-row">
            <label htmlFor="task-title">Tên công việc</label>
            <span
              className={
                trimmedLength > 100 ? 'char-count over-limit' : 'char-count'
              }
            >
              {trimmedLength}/100 ký tự
            </span>
          </div>
          <div className="input-row">
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (error) setError('')
              }}
              placeholder="Nhập tên công việc..."
            />
            <button type="submit">Thêm</button>
          </div>
        </div>
        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}
      </form>

      <div className="toolbar">
        <div className="filters" role="group" aria-label="Bộ lọc công việc">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={filter === item.key ? 'active' : ''}
              aria-pressed={filter === item.key}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="toolbar-meta">
          <p className="remaining">Còn {remaining} việc</p>
          {completedCount > 0 && (
            <button
              type="button"
              className="clear-done-btn"
              onClick={() => setTasks((prev) => clearCompleted(prev))}
            >
              Xóa việc đã xong
            </button>
          )}
        </div>
      </div>

      {visibleTasks.length === 0 ? (
        <p className="empty-state">
          {tasks.length === 0
            ? 'Chưa có công việc nào'
            : 'Không có công việc nào trong mục này'}
        </p>
      ) : (
        <ul className="task-list">
          {visibleTasks.map((task) => (
            <li key={task.id} className="task-item">
              <label className={task.done ? 'task-label done' : 'task-label'}>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => setTasks((prev) => toggleTask(prev, task.id))}
                />
                <span>{task.title}</span>
              </label>
              <button
                type="button"
                className="delete-btn"
                onClick={() => setTasks((prev) => removeTask(prev, task.id))}
              >
                Xóa
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
