// Тесты компонента TodoItem (React Testing Library).

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import TodoItem from './TodoItem.jsx'

const todo = { id: 'abc-1', text: 'Купить молоко', completed: false, createdAt: 1 }

// помощник: рисует задачу с «шпионами» вместо настоящих обработчиков
function setup(props = {}) {
  const handlers = { onToggle: vi.fn(), onDelete: vi.fn(), onEdit: vi.fn() }
  render(<TodoItem todo={todo} {...handlers} {...props} />)
  return { user: userEvent.setup(), ...handlers }
}

describe('TodoItem', () => {
  it('показывает текст задачи', () => {
    setup()
    expect(screen.getByText('Купить молоко')).toBeInTheDocument()
  })

  it('при клике на «Удалить» вызывает onDelete с id задачи', async () => {
    const { user, onDelete } = setup()

    await user.click(screen.getByRole('button', { name: 'Удалить' }))

    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledWith('abc-1')
  })

  it('при клике на чекбокс вызывает onToggle с id задачи', async () => {
    const { user, onToggle } = setup()

    await user.click(screen.getByRole('checkbox'))

    expect(onToggle).toHaveBeenCalledWith('abc-1')
  })

  it('выполненная задача отмечена галочкой и получает класс is-done', () => {
    setup({ todo: { ...todo, completed: true } })

    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByRole('listitem')).toHaveClass('is-done')
  })

  it('редактирование: «Изменить» → новый текст → Enter вызывает onEdit', async () => {
    const { user, onEdit } = setup()

    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    const input = screen.getByLabelText('Изменить текст задачи')
    await user.clear(input)
    await user.type(input, 'Купить кефир{Enter}')

    expect(onEdit).toHaveBeenCalledWith('abc-1', 'Купить кефир')
  })

  it('Escape отменяет редактирование и не вызывает onEdit', async () => {
    const { user, onEdit } = setup()

    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    await user.type(screen.getByLabelText('Изменить текст задачи'), ' лишнее{Escape}')

    expect(onEdit).not.toHaveBeenCalled()
    expect(screen.getByText('Купить молоко')).toBeInTheDocument()
  })

  it('не вызывает onEdit, если текст не изменился', async () => {
    const { user, onEdit } = setup()

    await user.click(screen.getByRole('button', { name: 'Изменить' }))
    await user.type(screen.getByLabelText('Изменить текст задачи'), '{Enter}')

    expect(onEdit).not.toHaveBeenCalled()
  })
})