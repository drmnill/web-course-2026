// проверка входных данных: сервер не доверяет клиенту
// каждая функция возвращает { error: "текст" } или { value: {...} }

export const TYPES = ['income', 'expense']

/** Проверяет строку вида YYYY-MM-DD и что такая дата существует (например, 2026-02-31 не пройдёт) */
export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** Превращает значение в положительное целое или возвращает null */
export function parseId(value) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 ? number : null
}

/** Тело запроса должно быть объектом (иначе, например, пустое тело) */
function isObject(body) {
  return body !== null && typeof body === 'object' && !Array.isArray(body)
}

export function validateCategory(body) {
  if (!isObject(body)) return { error: 'Тело запроса должно быть JSON-объектом' }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) return { error: 'Название категории обязательно' }
  if (name.length > 50) return { error: 'Название категории не длиннее 50 символов' }
  if (!TYPES.includes(body.type)) return { error: 'type должен быть "income" или "expense"' }

  return { value: { name, type: body.type } }
}

/** Проверяет поля операции (существование категории проверяется в роуте, там есть база) */
export function validateTransaction(body) {
  if (!isObject(body)) return { error: 'Тело запроса должно быть JSON-объектом' }

  const { amount, category_id: categoryId, date, comment } = body

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'amount должен быть числом больше 0' }
  }
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: 'category_id должен быть положительным целым числом' }
  }
  if (!isValidDate(date)) {
    return { error: 'date должна быть корректной датой в формате YYYY-MM-DD' }
  }
  if (comment !== undefined && comment !== null && typeof comment !== 'string') {
    return { error: 'comment должен быть строкой' }
  }
  if (typeof comment === 'string' && comment.length > 200) {
    return { error: 'comment не длиннее 200 символов' }
  }

  const cleanComment = typeof comment === 'string' && comment.trim() ? comment.trim() : null
  return { value: { amount, category_id: categoryId, date, comment: cleanComment } }
}

/** Проверяет query-параметры фильтров: ?category_id=&type=&from=&to= */
export function validateFilters(query) {
  const value = {}

  if (query.category_id !== undefined) {
    const id = parseId(query.category_id)
    if (id === null) return { error: 'category_id должен быть положительным целым числом' }
    value.category_id = id
  }
  if (query.type !== undefined) {
    if (!TYPES.includes(query.type)) return { error: 'type должен быть "income" или "expense"' }
    value.type = query.type
  }
  if (query.from !== undefined) {
    if (!isValidDate(query.from)) return { error: 'from должна быть датой в формате YYYY-MM-DD' }
    value.from = query.from
  }
  if (query.to !== undefined) {
    if (!isValidDate(query.to)) return { error: 'to должна быть датой в формате YYYY-MM-DD' }
    value.to = query.to
  }
  if (value.from && value.to && value.from > value.to) {
    return { error: 'from не может быть позже to' }
  }

  return { value }
}