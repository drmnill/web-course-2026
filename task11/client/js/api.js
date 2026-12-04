// все запросы к серверу собраны здесь

const API_URL = 'http://localhost:3001'

// общая функция запроса: возвращает данные или бросает Error с понятным текстом
async function request(path, options = {}) {
  let response

  try {
    response = await fetch(`${API_URL}${path}`, options)
  } catch (error) {
    // fetch отклоняется, только если ответа не было совсем
    throw new Error('Не удалось связаться с сервером. Проверьте, что он запущен (порт 3001).')
  }

  let data = null
  try {
    data = await response.json()
  } catch (error) {
    // у ответа может не быть тела, это не ошибка
  }

  // 400, 404, 500: берём текст ошибки, который прислал сервер
  if (!response.ok) {
    throw new Error(data?.error ?? `Ошибка сервера (${response.status})`)
  }

  return data
}

// настройки для запросов с JSON-телом
function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

export function getCategories() {
  return request('/categories')
}

export function createCategory(category) {
  return request('/categories', jsonOptions('POST', category))
}

// фильтры уходят на сервер параметрами запроса: /transactions?type=expense&from=2026-01-01
export function getTransactions(filters = {}) {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value) // пустые фильтры не отправляем
  }

  const query = params.toString()
  return request(query ? `/transactions?${query}` : '/transactions')
}

export function createTransaction(transaction) {
  return request('/transactions', jsonOptions('POST', transaction))
}

export function updateTransaction(id, transaction) {
  return request(`/transactions/${id}`, jsonOptions('PUT', transaction))
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' })
}
