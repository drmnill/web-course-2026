'use client'

// форма операции: одна и та же для создания (POST) и редактирования (PUT)
// если передан initial — форма редактирует эту операцию, иначе создаёт новую

import { useEffect, useState } from 'react'
import { createTransaction, updateTransaction } from '@/lib/api'
import { todayString } from '@/lib/format'

export default function TransactionForm({ categories, initial = null, preferredCategoryId = null, onSaved, onCancel }) {
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '')
  const [categoryId, setCategoryId] = useState(initial ? String(initial.category_id) : '')
  const [date, setDate] = useState(initial ? initial.date : todayString())
  const [comment, setComment] = useState(initial?.comment ?? '')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // когда рядом создали новую категорию, сразу выбираем её
  useEffect(() => {
    if (preferredCategoryId) setCategoryId(String(preferredCategoryId))
  }, [preferredCategoryId])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    const payload = {
      amount: Number(amount),
      category_id: Number(categoryId),
      date,
      comment,
    }

    try {
      const saved = initial
        ? await updateTransaction(initial.id, payload)
        : await createTransaction(payload)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
      setIsSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="tx-amount">Сумма</label>
        <input
          id="tx-amount"
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          placeholder="0.00"
          required
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="tx-category">Категория</label>
        <select id="tx-category" required value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
          <option value="" disabled>
            Выберите категорию
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} — {category.type === 'income' ? 'доход' : 'расход'}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="tx-date">Дата</label>
        <input id="tx-date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="tx-comment">Комментарий</label>
        <input
          id="tx-comment"
          type="text"
          maxLength={200}
          placeholder="Необязательно"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>

      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}

      <div className="form__buttons">
        <button type="submit" className="btn btn--primary" disabled={isSaving}>
          {initial ? 'Сохранить' : 'Добавить операцию'}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel} disabled={isSaving}>
            Отмена
          </button>
        )}
      </div>
    </form>
  )
}