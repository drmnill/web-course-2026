'use client'

// список операций со сводкой и фильтрами
// данные берутся из нашего API: GET /api/categories и GET /api/transactions?...

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getCategories, getTransactions } from '@/lib/api'
import { formatDate, formatMoney } from '@/lib/format'

const EMPTY_FILTERS = { category_id: '', type: '', from: '', to: '' }

export default function TransactionsView() {
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  // категории для выпадающего списка фильтра загружаем один раз
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message))
  }, [])

  // операции перезагружаются при каждом изменении фильтров
  useEffect(() => {
    let isCurrent = true // защита от гонки: ответ на старый запрос не должен затереть новый
    setIsLoading(true)

    getTransactions(filters)
      .then((data) => {
        if (!isCurrent) return
        setTransactions(data)
        setError('')
      })
      .catch((err) => {
        if (isCurrent) setError(err.message)
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [filters])

  function handleFilterChange(event) {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  // сводка считается по тем операциям, что сейчас на экране
  const totals = transactions.reduce(
    (sum, tx) => {
      if (tx.type === 'income') sum.income += tx.amount
      else sum.expense += tx.amount
      return sum
    },
    { income: 0, expense: 0 },
  )
  const balance = totals.income - totals.expense

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Операции</h1>
        <Link href="/add" className="btn btn--primary">
          + Добавить
        </Link>
      </div>

      {error && (
        <p className="message message--error" role="alert">
          {error}
        </p>
      )}

      <section className="summary" aria-label="Сводка">
        <div className="summary__card">
          <span className="summary__label">Доходы</span>
          <strong className="summary__value summary__value--income">{formatMoney(totals.income)}</strong>
        </div>
        <div className="summary__card">
          <span className="summary__label">Расходы</span>
          <strong className="summary__value summary__value--expense">{formatMoney(totals.expense)}</strong>
        </div>
        <div className="summary__card">
          <span className="summary__label">Баланс</span>
          <strong className={`summary__value ${balance >= 0 ? 'is-positive' : 'is-negative'}`}>
            {formatMoney(balance)}
          </strong>
        </div>
      </section>

      <div className="layout">
        <aside className="side">
          <section className="panel">
            <h2 className="panel__title">Фильтры</h2>
            <form className="filters" onSubmit={(event) => event.preventDefault()}>
              <div className="field">
                <label htmlFor="filter-category">Категория</label>
                <select id="filter-category" name="category_id" value={filters.category_id} onChange={handleFilterChange}>
                  <option value="">Все</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="filter-type">Тип</label>
                <select id="filter-type" name="type" value={filters.type} onChange={handleFilterChange}>
                  <option value="">Все</option>
                  <option value="income">Доходы</option>
                  <option value="expense">Расходы</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="filter-from">С даты</label>
                <input id="filter-from" type="date" name="from" value={filters.from} onChange={handleFilterChange} />
              </div>

              <div className="field">
                <label htmlFor="filter-to">По дату</label>
                <input id="filter-to" type="date" name="to" value={filters.to} onChange={handleFilterChange} />
              </div>

              <button type="button" className="btn btn--small" onClick={() => setFilters(EMPTY_FILTERS)}>
                Сбросить
              </button>
            </form>
          </section>
        </aside>

        <section className="content" aria-label="Список операций">
          <ul className="list">
            {transactions.length === 0 ? (
              <li className="empty">{isLoading ? 'Загрузка…' : 'Операций нет'}</li>
            ) : (
              transactions.map((tx) => (
                <li key={tx.id}>
                  {/* вся карточка — ссылка на динамическую страницу /transaction/[id] */}
                  <Link href={`/transaction/${tx.id}`} className={`tx tx--${tx.type}`}>
                    <span className="tx__main">
                      <span className="tx__category">{tx.category_name}</span>
                      <span className="tx__meta">
                        {formatDate(tx.date)}
                        {tx.comment ? ` · ${tx.comment}` : ''}
                      </span>
                    </span>
                    <span className="tx__amount">
                      {tx.type === 'income' ? '+' : '−'}
                      {formatMoney(tx.amount)}
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </>
  )
}