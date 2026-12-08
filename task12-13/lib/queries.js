// запросы к базе, которые нужны сразу нескольким route handlers

import { getDb } from '@/lib/db'

// одна операция вместе с названием и типом категории
export const SELECT_TRANSACTION = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`

export function findTransaction(id) {
  return getDb().prepare(`${SELECT_TRANSACTION} WHERE t.id = ?`).get(id)
}

export function categoryExists(id) {
  return Boolean(getDb().prepare('SELECT 1 FROM categories WHERE id = ?').get(id))
}