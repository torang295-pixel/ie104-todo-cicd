import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it } from 'vitest'
import App from './App'

beforeEach(() => {
  localStorage.clear()
})

it('thêm việc mới và cập nhật bộ đếm', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Mua sữa')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))

  expect(screen.getByText('Mua sữa')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
})

it('báo lỗi và không thêm khi tên trống hoặc quá 100 ký tự', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()

  await user.type(screen.getByLabelText('Tên công việc'), 'a'.repeat(101))
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByRole('alert')).toHaveTextContent('100')
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('đánh dấu hoàn thành và xóa công việc cập nhật đúng giao diện', async () => {
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByLabelText('Tên công việc'), 'Học GitHub Actions')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))

  await user.click(screen.getByRole('checkbox', { name: 'Học GitHub Actions' }))
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Xóa' }))
  expect(screen.queryByText('Học GitHub Actions')).not.toBeInTheDocument()
})

it('lọc danh sách theo Tất cả, Chưa xong, Đã xong', async () => {
  const user = userEvent.setup()
  render(<App />)

  const input = screen.getByLabelText('Tên công việc')
  const addButton = screen.getByRole('button', { name: 'Thêm' })

  await user.type(input, 'Việc chưa xong')
  await user.click(addButton)
  await user.type(input, 'Việc đã xong')
  await user.click(addButton)

  await user.click(screen.getByRole('checkbox', { name: 'Việc đã xong' }))

  await user.click(screen.getByRole('button', { name: 'Chưa xong' }))
  expect(screen.getByText('Việc chưa xong')).toBeInTheDocument()
  expect(screen.queryByText('Việc đã xong')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Đã xong' }))
  expect(screen.getByText('Việc đã xong')).toBeInTheDocument()
  expect(screen.queryByText('Việc chưa xong')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Tất cả' }))
  expect(screen.getByText('Việc chưa xong')).toBeInTheDocument()
  expect(screen.getByText('Việc đã xong')).toBeInTheDocument()
})

it('hiển thị trạng thái trống khi chưa có việc hoặc bộ lọc không có kết quả', async () => {
  const user = userEvent.setup()
  render(<App />)

  expect(screen.getByText('Chưa có công việc nào')).toBeInTheDocument()

  await user.type(screen.getByLabelText('Tên công việc'), 'Đọc tài liệu')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.queryByText('Chưa có công việc nào')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Đã xong' }))
  expect(
    screen.getByText('Không có công việc nào trong mục này'),
  ).toBeInTheDocument()
})

it('cập nhật bộ đếm ký tự trực tiếp khi nhập tên công việc', async () => {
  const user = userEvent.setup()
  render(<App />)

  expect(screen.getByText('0/100 ký tự')).toBeInTheDocument()

  await user.type(screen.getByLabelText('Tên công việc'), 'Mua sữa')
  expect(screen.getByText('7/100 ký tự')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByText('0/100 ký tự')).toBeInTheDocument()
})

it('xóa toàn bộ việc đã hoàn thành bằng nút Xóa việc đã xong', async () => {
  const user = userEvent.setup()
  render(<App />)

  const input = screen.getByLabelText('Tên công việc')
  const addButton = screen.getByRole('button', { name: 'Thêm' })

  await user.type(input, 'Việc giữ lại')
  await user.click(addButton)
  await user.type(input, 'Việc hoàn thành')
  await user.click(addButton)

  await user.click(screen.getByRole('checkbox', { name: 'Việc hoàn thành' }))
  await user.click(screen.getByRole('button', { name: 'Xóa việc đã xong' }))

  expect(screen.getByText('Việc giữ lại')).toBeInTheDocument()
  expect(screen.queryByText('Việc hoàn thành')).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: 'Xóa việc đã xong' }),
  ).not.toBeInTheDocument()
})
