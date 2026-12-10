import { expect, test } from '@playwright/test'

test('thêm, hoàn thành và lọc công việc trên trình duyệt thật', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Tên công việc').fill('Nộp báo cáo')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByLabel('Tên công việc').fill('Ôn thi IE104')
  await page.getByRole('button', { name: 'Thêm' }).click()

  await expect(page.getByText('Còn 2 việc')).toBeVisible()

  await page.getByRole('checkbox', { name: 'Nộp báo cáo' }).check()
  await expect(page.getByText('Còn 1 việc')).toBeVisible()

  await page.getByRole('button', { name: 'Chưa xong', exact: true }).click()
  await expect(page.getByText('Ôn thi IE104')).toBeVisible()
  await expect(page.getByText('Nộp báo cáo')).toBeHidden()

  await page.getByRole('button', { name: 'Đã xong', exact: true }).click()
  await expect(page.getByText('Nộp báo cáo')).toBeVisible()
  await expect(page.getByText('Ôn thi IE104')).toBeHidden()

  await page.getByRole('button', { name: 'Tất cả', exact: true }).click()
  await expect(page.getByText('Nộp báo cáo')).toBeVisible()
  await expect(page.getByText('Ôn thi IE104')).toBeVisible()
})

test('tải lại trang vẫn giữ nguyên danh sách trong localStorage', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Tên công việc').fill('Deploy lên Vercel')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByRole('checkbox', { name: 'Deploy lên Vercel' }).check()

  await page.reload()

  const checkbox = page.getByRole('checkbox', { name: 'Deploy lên Vercel' })
  await expect(checkbox).toBeChecked()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
})
