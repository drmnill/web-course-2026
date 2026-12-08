'use client'

// содержимое страницы /transaction/[id]: просмотр, редактирование и удаление
// id приходит из адреса через props, данные — из GET /api/transactions/:id

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { deleteTransaction, getCategories, getTransaction } from '@/lib/api'
import { formatDate, formatMoney } from '@/lib/format'
import TransactionForm from '@/components/TransactionForm'

export default function TransactionDetails({ id }) {
  const router = useRouter()
  const [transaction, setTransaction] = useState(null)
  const [categories, setCategories] = useState([])
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrent = true
    setIsLoading(true)

    // операция и категории (они нужны форме редактирования) грузятся параллельно
    Promise.all([getTransaction(id), getCategories()])
      .then(([tx, cats]) => {
        if (!isCurrent) return
        setTransaction(tx)
        setCategories(cats)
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
  }, [id])

  async function handleDelete() {
    if (!window.confirm('Удалить эту операцию?')) return
    try {
      await deleteTransaction(id)
      router.push('/')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleSaved(updated) {
    setTransaction(updated)
    setIsEditing(false)
  }

  if (isLoading) {
    return <p className="empty">Загрузка…</p>
  }

  // операции нет (404) или сервер недоступен
  if (!transaction) {
    return (
      <>
        <p className="message message--error" role="alert">
          {error || 'Операция не найдена'}
        </p>
        <Link href="/" className="btn btn--small back-link">
          ← К списку операций
        </Link>
      </>
    )
  }

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Операция №{transaction.id}</h1>
        <Link href="/" className="btn btn--small">
          ← К списку
        </Link>
      </div>

      {error && (
        <p className="message message--error" role="alert">
          {error}
        </p>
      )}

      {isEditing ? (
        <section className="panel narrow">
          <h2 className="panel__title">Редактирование</h2>
          <TransactionForm
            categories={categories}
            initial={transaction}
            onSaved={handleSaved}
            onCancel={() => setIsEditing(false)}
          />
        </section>
      ) : (
        <section className={`panel details narrow details--${transaction.type}`}>
          <p className="details__amount">
            {transaction.type === 'income' ? '+' : '−'}
            {formatMoney(transaction.amount)}
          </p>

          <dl className="details__list">
            <div>
              <dt>Категория</dt>
              <dd>{transaction.category_name}</dd>
            </div>
            <div>
              <dt>Тип</dt>
              <dd>{transaction.type === 'income' ? 'Доход' : 'Расход'}</dd>
            </div>
            <div>
              <dt>Дата</dt>
              <dd>{formatDate(transaction.date)}</dd>
            </div>
            <div>
              <dt>Комментарий</dt>
              <dd>{transaction.comment || '—'}</dd>
            </div>
          </dl>

          <div className="form__buttons">
            <button type="button" className="btn btn--primary" onClick={() => setIsEditing(true)}>
              Редактировать
            </button>
            <button type="button" className="btn btn--danger" onClick={handleDelete}>
              Удалить
            </button>
          </div>
        </section>
      )}
    </>
  )
}