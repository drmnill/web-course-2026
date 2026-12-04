// точка входа: подключает middleware и роуты и запускает сервер на порту 3001

import express from 'express'
import cors from 'cors'
import categoriesRouter from './routes/categories.js'
import transactionsRouter from './routes/transactions.js'

const PORT = 3001
const app = express()

app.use(cors())          // разрешаем запросы с другого адреса (фронтенд на другом порту)
app.use(express.json())  // разбирает JSON из тела запроса в req.body

app.use('/categories', categoriesRouter)
app.use('/transactions', transactionsRouter)

// запрос на несуществующий маршрут
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' })
})

// общий обработчик ошибок (например, сломанный JSON в теле запроса)
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' })
  }
  console.error(err)
  res.status(500).json({ error: 'Внутренняя ошибка сервера' })
})

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`)
})