// Короткие тесты простых компонентов: Stats, TodoList, Filters.

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Filters from './Filters.jsx'
import Stats from './Stats.jsx'
import TodoList from './TodoList.jsx'

describe('Stats', () => {
  it('показывает количества задач', () => {
    render(<Stats stats={{ total: 5, active: 3, completed: 2 }} />)

    expect(screen.getByText(/Всего:/)).toHaveTextContent('Всего: 5')
    expect(screen.getByText(/Активных:/)).toHaveTextContent('Активных: 3')
    expect(screen.getByText(/Выполнено:/)).toHaveTextContent('Выполнено: 2')
  })
})

describe('TodoList', () => {
  const noop = vi.fn()

  it('при пустом списке показывает подсказку «Задач нет»', () => {
    render(<TodoList todos={[]} onToggle={noop} onDelete={noop} onEdit={noop} />)
    expect(screen.getByText('Задач нет')).toBeInTheDocument()
  })

  it('рисует по одной карточке на каждую задачу', () => {
    const todos = [
      { id: '1', text: 'Первая', completed: false, createdAt: 1 },
      { id: '2', text: 'Вторая', completed: true, createdAt: 2 },
    ]
    render(<TodoList todos={todos} onToggle={noop} onDelete={noop} onEdit={noop} />)

    expect(screen.getByText('Первая')).toBeInTheDocument()
    expect(screen.getByText('Вторая')).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox')).toHaveLength(2)
  })
})

describe('Filters', () => {
  const filters = [
    { id: 'all', label: 'Все' },
    { id: 'active', label: 'Активные' },
  ]

  it('выделяет текущий фильтр', () => {
    render(<Filters filters={filters} current="active" onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Активные' })).toHaveClass('is-active')
    expect(screen.getByRole('button', { name: 'Все' })).not.toHaveClass('is-active')
  })

  it('при клике вызывает onChange с id фильтра', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Filters filters={filters} current="all" onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: 'Активные' }))

    expect(onChange).toHaveBeenCalledWith('active')
  })
})