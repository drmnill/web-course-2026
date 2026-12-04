// роуты категорий: GET /categories и POST /categories

import { Router } from 'express'
import db from '../db.js'
import { validateCategory } from '../validation.js'

const router = Router()

// вернуть все категории
router.get('/', (req, res) => {
  try {
    const categories = db.prepare('SELECT id, name, type FROM categories ORDER BY id').all()
    res.json(categories)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Не удалось получить категории' })
  }
})

// создать категорию
router.post('/', (req, res) => {
  try {
    const { error, value } = validateCategory(req.body)
    if (error) return res.status(400).json({ error })

    const result = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(value.name, value.type)

    res.status(201).json({ id: Number(result.lastInsertRowid), ...value })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Не удалось создать категорию' })
  }
})

export default router
