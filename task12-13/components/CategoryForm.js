'use client'

// маленькая форма новой категории: POST /api/categories

import { useState } from 'react'
import { createCategory } from '@/lib/api'

export default function CategoryForm({ onCreated }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('expense')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSaving(true)

    try {
      const category = await createCategory({ name, type })
      setName('')
      onCreated(category)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="cat-name">Название</label>
        <input
          id="cat-name"
          type="text"
          maxLength={50}
          placeholder="Например, Подарки"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="cat-type">Тип</label>
        <select id="cat-type" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </div>

      {error && (
        <p className="form__error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn" disabled={isSaving}>
        Создать категорию
      </button>
    </form>
  )
}