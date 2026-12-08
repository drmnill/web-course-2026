// API routes операций: GET /api/transactions (с фильтрами) и POST /api/transactions

import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { SELECT_TRANSACTION, categoryExists, findTransaction } from '@/lib/queries'
import { validateFilters, validateTransaction } from '@/lib/validation'
import { errorResponse, readJson } from '@/lib/http'

export const dynamic = 'force-dynamic'

// вернуть операции; фильтры из адреса (?type=expense&from=...) превращаются в WHERE
export async function GET(request) {
  try {
    // searchParams — это то, что в Express было req.query
    const query = Object.fromEntries(request.nextUrl.searchParams)
    const { error, value: filters } = validateFilters(query)
    if (error) return errorResponse(error, 400)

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

    return NextResponse.json(getDb().prepare(sql).all(...params))
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось получить операции', 500)
  }
}

// создать операцию
export async function POST(request) {
  try {
    const parsed = await readJson(request)
    if (parsed.error) return errorResponse(parsed.error, 400)

    const { error, value } = validateTransaction(parsed.body)
    if (error) return errorResponse(error, 400)
    if (!categoryExists(value.category_id)) {
      return errorResponse('Категории с таким category_id не существует', 400)
    }

    const result = getDb()
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(value.amount, value.category_id, value.date, value.comment)

    return NextResponse.json(findTransaction(Number(result.lastInsertRowid)), { status: 201 })
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось создать операцию', 500)
  }
}