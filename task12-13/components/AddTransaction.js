'use client'

// содержимое страницы /add: форма операции + форма новой категории

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getCategories } from '@/lib/api'
import TransactionForm from '@/components/TransactionForm'
import CategoryForm from '@/components/CategoryForm'

export default function AddTransaction() {
  const router = useRouter()
  const [categories, setCategories] = useState(null) // null — ещё грузятся
  const [newCategoryId, setNewCategoryId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message))
  }, [])

  // новая категория добавляется в список и сразу выбирается в форме операции
  function handleCategoryCreated(category) {
    setCategories((prev) => [...prev, category])
    setNewCategoryId(category.id)
  }

  // после сохранения возвращаемся к списку
  function handleSaved() {
    router.push('/')
  }

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Новая операция</h1>
      </div>

      {error && (
        <p className="message message--error" role="alert">
          {error}
        </p>
      )}

      {categories === null ? (
        !error && <p className="empty">Загрузка…</p>
      ) : (
        <div className="stack">
          <section className="panel">
            <h2 className="panel__title">Операция</h2>
            <TransactionForm
              categories={categories}
              preferredCategoryId={newCategoryId}
              onSaved={handleSaved}
            />
          </section>

          <section className="panel">
            <h2 className="panel__title">Нет нужной категории?</h2>
            <CategoryForm onCreated={handleCategoryCreated} />
          </section>
        </div>
      )}
    </>
  )
}