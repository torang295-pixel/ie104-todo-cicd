const STORAGE_KEY = 'todos'
const MAX_TITLE_LENGTH = 100

export function createTask(title) {
  const trimmed = String(title ?? '').trim()
  if (trimmed.length === 0) {
    throw new Error('Tên công việc không được để trống')
  }
  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new Error('Tên công việc tối đa 100 ký tự')
  }
  return {
    id: crypto.randomUUID(),
    title: trimmed,
    done: false,
  }
}

export function toggleTask(tasks, id) {
  return tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  )
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id)
}

export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter((task) => !task.done)
  if (filter === 'done') return tasks.filter((task) => task.done)
  return tasks
}

export function countRemaining(tasks) {
  return tasks.filter((task) => !task.done).length
}

export function clearCompleted(tasks) {
  return tasks.filter((task) => !task.done)
}

export function loadTasks() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
}

export function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}
