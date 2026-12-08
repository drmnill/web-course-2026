// API routes одной операции: GET, PUT, DELETE /api/transactions/:id
// папка [id] — динамический сегмент, его значение приходит в params.id

import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { categoryExists, findTransaction } from '@/lib/queries'
import { parseId, validateTransaction } from '@/lib/validation'
import { errorResponse, readJson } from '@/lib/http'

export const dynamic = 'force-dynamic'

// в Next.js 15+ params — это Promise, поэтому его нужно дождаться через await
async function readId(context) {
  const { id } = await context.params
  return parseId(id)
}

// вернуть одну операцию (нужна странице /transaction/[id])
export async function GET(request, context) {
  try {
    const id = await readId(context)
    if (id === null) return errorResponse('id должен быть положительным целым числом', 400)

    const transaction = findTransaction(id)
    if (!transaction) return errorResponse('Операция не найдена', 404)

    return NextResponse.json(transaction)
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось получить операцию', 500)
  }
}

// обновить операцию
export async function PUT(request, context) {
  try {
    const id = await readId(context)
    if (id === null) return errorResponse('id должен быть положительным целым числом', 400)
    if (!findTransaction(id)) return errorResponse('Операция не найдена', 404)

    const parsed = await readJson(request)
    if (parsed.error) return errorResponse(parsed.error, 400)

    const { error, value } = validateTransaction(parsed.body)
    if (error) return errorResponse(error, 400)
    if (!categoryExists(value.category_id)) {
      return errorResponse('Категории с таким category_id не существует', 400)
    }

    getDb()
      .prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(value.amount, value.category_id, value.date, value.comment, id)

    return NextResponse.json(findTransaction(id))
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось обновить операцию', 500)
  }
}

// удалить операцию
export async function DELETE(request, context) {
  try {
    const id = await readId(context)
    if (id === null) return errorResponse('id должен быть положительным целым числом', 400)

    const result = getDb().prepare('DELETE FROM transactions WHERE id = ?').run(id)
    if (result.changes === 0) return errorResponse('Операция не найдена', 404)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return errorResponse('Не удалось удалить операцию', 500)
  }
}