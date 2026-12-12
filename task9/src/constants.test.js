// Юнит-тесты логики фильтрации и сортировки (без React и без DOM).

import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTER, DEFAULT_SORT, FILTERS, SORTS } from './constants.js'

const findFilter = (id) => FILTERS.find((filter) => filter.id === id)
const findSort = (id) => SORTS.find((sort) => sort.id === id)

const todos = [
  { id: '1', text: 'Яблоко', completed: false, createdAt: 100 },
  { id: '2', text: 'Арбуз', completed: true, createdAt: 300 },
  { id: '3', text: 'Банан', completed: false, createdAt: 200 },
]

describe('FILTERS', () => {
  it('«Все» оставляет все задачи', () => {
    expect(todos.filter(findFilter('all').predicate)).toHaveLength(3)
  })

  it('«Активные» оставляет только невыполненные', () => {
    const result = todos.filter(findFilter('active').predicate)
    expect(result.map((todo) => todo.id)).toEqual(['1', '3'])
  })

  it('«Выполненные» оставляет только выполненные', () => {
    const result = todos.filter(findFilter('completed').predicate)
    expect(result.map((todo) => todo.id)).toEqual(['2'])
  })

  it('на пустом списке любой фильтр возвращает пустой список', () => {
    for (const filter of FILTERS) {
      expect([].filter(filter.predicate)).toEqual([])
    }
  })

  it('каждый фильтр описан полностью, а id не повторяются', () => {
    const ids = FILTERS.map((filter) => filter.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const filter of FILTERS) {
      expect(typeof filter.label).toBe('string')
      expect(typeof filter.predicate).toBe('function')
    }
  })

  it('фильтр и сортировка по умолчанию существуют в конфигурации', () => {
    expect(findFilter(DEFAULT_FILTER)).toBeDefined()
    expect(findSort(DEFAULT_SORT)).toBeDefined()
  })
})

describe('SORTS', () => {
  const sorted = (id) => [...todos].sort(findSort(id).compare).map((todo) => todo.id)

  it('«Сначала новые»: больший createdAt идёт раньше', () => {
    expect(sorted('new')).toEqual(['2', '3', '1'])
  })

  it('«Сначала старые»: меньший createdAt идёт раньше', () => {
    expect(sorted('old')).toEqual(['1', '3', '2'])
  })

  it('«А→Я» сортирует русский алфавит', () => {
    expect(sorted('az')).toEqual(['2', '3', '1']) // Арбуз, Банан, Яблоко
  })

  it('«Я→А» сортирует в обратном порядке', () => {
    expect(sorted('za')).toEqual(['1', '3', '2']) // Яблоко, Банан, Арбуз
  })

  it('сортировка копии не меняет исходный массив', () => {
    const original = todos.map((todo) => todo.id)
    ;[...todos].sort(findSort('az').compare)
    expect(todos.map((todo) => todo.id)).toEqual(original)
  })

  it('фильтрация вместе с сортировкой даёт ожидаемый список', () => {
    const result = [...todos]
      .filter(findFilter('active').predicate)
      .sort(findSort('az').compare)
      .map((todo) => todo.text)
    expect(result).toEqual(['Банан', 'Яблоко'])
  })
})