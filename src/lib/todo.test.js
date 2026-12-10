import { describe, expect, it } from 'vitest'
import {
  clearCompleted,
  countRemaining,
  createTask,
  filterTasks,
  removeTask,
  toggleTask,
} from './todo'

describe('createTask', () => {
  it('từ chối tên rỗng (0 ký tự)', () => {
    expect(() => createTask('')).toThrow()
  })

  it('từ chối tên chỉ có khoảng trắng', () => {
    expect(() => createTask('   ')).toThrow()
  })

  it('chấp nhận tên dài đúng 1 ký tự sau khi bỏ khoảng trắng', () => {
    const task = createTask('  A  ')
    expect(task.title).toBe('A')
    expect(task.done).toBe(false)
    expect(task.id).toBeTruthy()
  })

  it('chấp nhận tên dài đúng 100 ký tự', () => {
    const task = createTask('a'.repeat(100))
    expect(task.title).toHaveLength(100)
  })

  it('từ chối tên dài 101 ký tự', () => {
    expect(() => createTask('a'.repeat(101))).toThrow()
  })
})

describe('toggleTask', () => {
  it('đảo trạng thái hoàn thành của đúng công việc', () => {
    const tasks = [
      { id: '1', title: 'Việc 1', done: false },
      { id: '2', title: 'Việc 2', done: true },
    ]
    const updated = toggleTask(tasks, '1')
    expect(updated[0].done).toBe(true)
    expect(updated[1].done).toBe(true)
  })
})

describe('removeTask', () => {
  it('xóa đúng công việc theo id', () => {
    const tasks = [
      { id: '1', title: 'Việc 1', done: false },
      { id: '2', title: 'Việc 2', done: false },
    ]
    expect(removeTask(tasks, '1')).toEqual([
      { id: '2', title: 'Việc 2', done: false },
    ])
  })
})

describe('filterTasks', () => {
  const tasks = [
    { id: '1', title: 'Chưa làm', done: false },
    { id: '2', title: 'Đã làm', done: true },
  ]

  it('lọc đúng theo all, active, done', () => {
    expect(filterTasks(tasks, 'all')).toHaveLength(2)
    expect(filterTasks(tasks, 'active')).toEqual([tasks[0]])
    expect(filterTasks(tasks, 'done')).toEqual([tasks[1]])
  })
})

describe('countRemaining', () => {
  it('đếm đúng số việc chưa hoàn thành', () => {
    const tasks = [
      { id: '1', title: 'A', done: false },
      { id: '2', title: 'B', done: true },
      { id: '3', title: 'C', done: false },
    ]
    expect(countRemaining(tasks)).toBe(2)
  })
})

describe('clearCompleted', () => {
  it('xóa toàn bộ việc đã hoàn thành và giữ lại việc chưa xong', () => {
    const tasks = [
      { id: '1', title: 'Chưa xong', done: false },
      { id: '2', title: 'Đã xong', done: true },
    ]
    expect(clearCompleted(tasks)).toEqual([
      { id: '1', title: 'Chưa xong', done: false },
    ])
  })
})
