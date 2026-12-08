// клиентский слой: все запросы к собственным API routes
// пути относительные (/api/...): фронтенд и бэкенд теперь одно приложение, порт один

async function request(url, options = {}) {
  let response
  try {
    response = await fetch(url, { cache: 'no-store', ...options })
  } catch {
    throw new Error('Не удалось связаться с сервером')
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // тело ответа пустое или не JSON — оставляем null
  }

  if (!response.ok) {
    throw new Error(data?.error ?? `Ошибка сервера (${response.status})`)
  }
  return data
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

export function getCategories() {
  return request('/api/categories')
}

export function createCategory(category) {
  return request('/api/categories', jsonOptions('POST', category))
}

/** filters: { category_id, type, from, to } — пустые значения в запрос не попадают */
export function getTransactions(filters = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== undefined && value !== null) {
      params.set(key, value)
    }
  }
  const query = params.toString()
  return request(query ? `/api/transactions?${query}` : '/api/transactions')
}

export function getTransaction(id) {
  return request(`/api/transactions/${id}`)
}

export function createTransaction(transaction) {
  return request('/api/transactions', jsonOptions('POST', transaction))
}

export function updateTransaction(id, transaction) {
  return request(`/api/transactions/${id}`, jsonOptions('PUT', transaction))
}

export function deleteTransaction(id) {
  return request(`/api/transactions/${id}`, { method: 'DELETE' })
}