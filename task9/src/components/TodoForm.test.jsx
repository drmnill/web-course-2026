// Тесты компонента TodoForm (React Testing Library).

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import TodoForm from './TodoForm.jsx'

describe('TodoForm', () => {
  it('отображает поле ввода, выбор типа и кнопку «Добавить»', () => {
    render(<TodoForm onAdd={vi.fn()} />)

    expect(screen.getByLabelText('Текст задачи')).toBeInTheDocument()
    expect(screen.getByLabelText('Тип задачи')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument()
  })

  it('при вводе текста и клике на «Добавить» вызывает onAdd с текстом и признаком выполнения', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn() // vi.fn() — «шпион»: запоминает, как его вызывали
    render(<TodoForm onAdd={onAdd} />)

    await user.type(screen.getByLabelText('Текст задачи'), 'Купить хлеб')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith('Купить хлеб', false)
  })

  it('передаёт completed = true, если выбран тип «Выполненная»', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoForm onAdd={onAdd} />)

    await user.type(screen.getByLabelText('Текст задачи'), 'Уже сделано')
    await user.selectOptions(screen.getByLabelText('Тип задачи'), 'done')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(onAdd).toHaveBeenCalledWith('Уже сделано', true)
  })

  it('убирает пробелы по краям текста', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoForm onAdd={onAdd} />)

    await user.type(screen.getByLabelText('Текст задачи'), '   Позвонить маме   ')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(onAdd).toHaveBeenCalledWith('Позвонить маме', false)
  })

  it('не вызывает onAdd, если текст пустой или состоит из пробелов', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<TodoForm onAdd={onAdd} />)

    await user.click(screen.getByRole('button', { name: 'Добавить' }))
    await user.type(screen.getByLabelText('Текст задачи'), '    ')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(onAdd).not.toHaveBeenCalled()
  })

  it('очищает поле ввода после добавления', async () => {
    const user = userEvent.setup()
    render(<TodoForm onAdd={vi.fn()} />)
    const input = screen.getByLabelText('Текст задачи')

    await user.type(input, 'Задача')
    await user.click(screen.getByRole('button', { name: 'Добавить' }))

    expect(input).toHaveValue('')
  })
})