// роуты операций: GET, POST, PUT, DELETE /transactions

import { Router } from 'express'
import db from '../db.js'
import { parseId, validateFilters, validateTransaction } from '../validation.js'

const router = Router()

// одна операция вместе с названием и типом категории
const SELECT_TRANSACTION = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`

function findTransaction(id) {
  return db.prepare(`${SELECT_TRANSACTION} WHERE t.id = ?`).get(id)
}

function categoryExists(id) {
  return Boolean(db.prepare('SELECT 1 FROM categories WHERE id = ?').get(id))
}

// вернуть операции; фильтры превращаются в WHERE прямо в SQL-запросе
router.get('/', (req, res) => {
  try {
    const { error, value: filters } = validateFilters(req.query)
    if (error) return res.status(400).json({ error })

    const conditions = []
    const params = []

    if (filters.category_id !== undefined) {
      conditions.push('t.category_id = ?')
      params.push(filters.category_id)
    }
    if (filters.type) {
      conditions.push('c.type = ?')
      params.push(filters.type)
    }
    if (filters.from) {
      conditions.push('t.date >= ?')
      params.push(filters.from)
    }
    if (filters.to) {
      conditions.push('t.date <= ?')
      params.push(filters.to)
    }

    // значения подставляются через ?, поэтому SQL-инъекция невозможна
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
    const sql = `${SELECT_TRANSACTION} ${where} ORDER BY t.date DESC, t.id DESC`

    res.json(db.prepare(sql).all(...params))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Не удалось получить операции' })
  }
})

// создать операцию
router.post('/', (req, res) => {
  try {
    const { error, value } = validateTransaction(req.body)
    if (error) return res.status(400).json({ error })
    if (!categoryExists(value.category_id)) {
      return res.status(400).json({ error: 'Категории с таким category_id не существует' })
    }

    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(value.amount, value.category_id, value.date, value.comment)

    res.status(201).json(findTransaction(Number(result.lastInsertRowid)))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Не удалось создать операцию' })
  }
})

// обновить операцию по id
router.put('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id)
    if (id === null) return res.status(400).json({ error: 'id должен быть положительным целым числом' })
    if (!findTransaction(id)) return res.status(404).json({ error: 'Операция не найдена' })

    const { error, value } = validateTransaction(req.body)
    if (error) return res.status(400).json({ error })
    if (!categoryExists(value.category_id)) {
      return res.status(400).json({ error: 'Категории с таким category_id не существует' })
    }

    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(value.amount, value.category_id, value.date, value.comment, id)

    res.json(findTransaction(id))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Не удалось обновить операцию' })
  }
})

// удалить операцию по id
router.delete('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id)
    if (id === null) return res.status(400).json({ error: 'id должен быть положительным целым числом' })

    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id)
    if (result.changes === 0) return res.status(404).json({ error: 'Операция не найдена' })

    res.json({ success: true })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Не удалось удалить операцию' })
  }
})

export default router