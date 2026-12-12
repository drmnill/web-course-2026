// Интеграционные тесты: App целиком, со всеми дочерними компонентами и localStorage.
// Проверяют, что части работают вместе так, как их видит пользователь.

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

async function addTodo(user, text, { done = false } = {}) {
  await user.type(screen.getByLabelText('Текст задачи'), text)
  if (done) await user.selectOptions(screen.getByLabelText('Тип задачи'), 'done')
  await user.click(screen.getByRole('button', { name: 'Добавить' }))
}

beforeEach(() => {
  localStorage.clear() // каждый тест начинается с пустого хранилища
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('сначала показывает «Задач нет»', () => {
    render(<App />)
    expect(screen.getByText('Задач нет')).toBeInTheDocument()
    expect(screen.getByText(/Всего:/)).toHaveTextContent('Всего: 0')
  })

  it('добавленная задача появляется в списке и в счётчиках', async () => {
    const user = userEvent.setup()
    render(<App />)

    await addTodo(user, 'Купить хлеб')

    expect(screen.getByText('Купить хлеб')).toBeInTheDocument()
    expect(screen.getByText(/Всего:/)).toHaveTextContent('Всего: 1')
    expect(screen.getByText(/Активных:/)).toHaveTextContent('Активных: 1')
  })

  it('отметка «выполнено» меняет счётчики', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addTodo(user, 'Задача')

    await user.click(screen.getByRole('checkbox'))

    expect(screen.getByText(/Активных:/)).toHaveTextContent('Активных: 0')
    expect(screen.getByText(/Выполнено:/)).toHaveTextContent('Выполнено: 1')
  })

  it('кнопка «Удалить» убирает задачу из списка', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addTodo(user, 'Лишняя задача')

    await user.click(screen.getByRole('button', { name: 'Удалить' }))

    expect(screen.queryByText('Лишняя задача')).not.toBeInTheDocument()
    expect(screen.getByText('Задач нет')).toBeInTheDocument()
  })

  it('редактирование: новый текст заменяет старый в списке', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addTodo(user, 'Старый текст')

    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    const input = screen.getByLabelText('Изменить текст задачи')
    await user.clear(input)
    await user.type(input, 'Новый текст{Enter}')

    expect(screen.getByText('Новый текст')).toBeInTheDocument()
    expect(screen.queryByText('Старый текст')).not.toBeInTheDocument()
  })

  it('фильтр «Активные» скрывает выполненные задачи', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addTodo(user, 'Активная')
    await addTodo(user, 'Готовая', { done: true })

    await user.click(screen.getByRole('button', { name: 'Активные' }))

    expect(screen.getByText('Активная')).toBeInTheDocument()
    expect(screen.queryByText('Готовая')).not.toBeInTheDocument()
  })

  it('сортировка «А→Я» ставит задачи по алфавиту', async () => {
    const user = userEvent.setup()
    render(<App />)
    await addTodo(user, 'Яблоко')
    await addTodo(user, 'Арбуз')

    await user.selectOptions(screen.getByLabelText('Сортировка'), 'az')

    const order = screen.getAllByText(/Яблоко|Арбуз/).map((node) => node.textContent)
    expect(order).toEqual(['Арбуз', 'Яблоко'])
  })

  it('задачи сохраняются в localStorage и восстанавливаются после «перезагрузки»', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await addTodo(user, 'Не потерять')
    unmount() // закрыли «страницу»

    render(<App />) // открыли заново

    expect(screen.getByText('Не потерять')).toBeInTheDocument()
  })

  it('повреждённые данные в localStorage не ломают приложение', () => {
    localStorage.setItem('todo-react:todos', '{это не JSON')
    render(<App />)
    expect(screen.getByText('Задач нет')).toBeInTheDocument()
  })

  describe('загрузка задач с сервера (fetch подменён)', () => {
    it('добавляет задачи с сервера, а повторный импорт не создаёт дубли', async () => {
      const user = userEvent.setup()
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          { id: 1, title: 'Серверная задача', completed: false },
          { id: 2, title: 'Вторая с сервера', completed: true },
        ],
      })
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)
      const button = screen.getByRole('button', { name: 'Загрузить задачи с сервера' })

      await user.click(button)
      expect(await screen.findByText('Серверная задача')).toBeInTheDocument()
      await user.click(button)

      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect(screen.getByText(/Всего:/)).toHaveTextContent('Всего: 2')
    })

    it('при ошибке сервера показывает сообщение и не добавляет задач', async () => {
      const user = userEvent.setup()
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
      render(<App />)

      await user.click(screen.getByRole('button', { name: 'Загрузить задачи с сервера' }))

      expect(await screen.findByText(/Не удалось загрузить задачи/)).toBeInTheDocument()
      expect(screen.getByText('Задач нет')).toBeInTheDocument()
    })
  })
})