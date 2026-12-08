// API routes категорий: GET /api/categories и POST /api/categories
// имя функции (GET, POST) = HTTP-метод, который она обрабатывает

import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { validateCategory } from '@/lib/validation'
import { errorResponse, readJson } from '@/lib/http'

export const dynamic = 'force-dynamic' // ответ зависит от базы, кэшировать его нельзя

// вернуть все категории
export async function GET() {
  try {
    const categories = getDb().prepare('SELECT id, name, type FROM categories ORDER BY id').all()
    return NextResponse.json(categories)
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось получить категории', 500)
  }
}

// создать категорию
export async function POST(request) {
  try {
    const parsed = await readJson(request)
    if (parsed.error) return errorResponse(parsed.error, 400)

    const { error, value } = validateCategory(parsed.body)
    if (error) return errorResponse(error, 400)

    const result = getDb()
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(value.name, value.type)

    return NextResponse.json({ id: Number(result.lastInsertRowid), ...value }, { status: 201 })
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось создать категорию', 500)
  }
}