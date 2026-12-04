# Zen-Money: сервер

Сервер на Node.js + Express с базой данных SQLite (`better-sqlite3`). Работает на порту **3001**.

## Установка и запуск

```bash
cd server
npm install
npm start
```

В терминале появится строка `Сервер запущен: http://localhost:3001`. Сервер нужно оставить запущенным, пока работает фронтенд.

> На Windows в PowerShell команда `npm` может быть заблокирована. Выполните один раз:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` или откройте терминал Git Bash / Command Prompt.

## База данных

Файл `database.sqlite` создаётся автоматически рядом с `db.js` при первом запуске, вместе с таблицами `categories` и `transactions`.
Если таблица категорий пуста, добавляются стартовые категории: «Еда» и «Транспорт» (расход), «Зарплата» (доход).
Файл базы добавлен в `.gitignore` и не коммитится. Чтобы начать с чистой базы, остановите сервер и удалите `database.sqlite`.

## Структура

| Файл | Назначение |
|---|---|
| `server.js` | точка входа: `cors()`, `express.json()`, подключение роутов, обработка 404 и ошибок |
| `db.js` | подключение к SQLite, создание таблиц, стартовые категории |
| `validation.js` | проверка входных данных (тело запроса, query-параметры, даты) |
| `routes/categories.js` | `GET /categories`, `POST /categories` |
| `routes/transactions.js` | `GET`, `POST`, `PUT /:id`, `DELETE /:id` для `/transactions` |

## API

| Метод | Роут | Что делает | Статусы |
|---|---|---|---|
| GET | `/categories` | все категории | 200 |
| POST | `/categories` | создать категорию (`name`, `type`) | 201, 400 |
| GET | `/transactions` | операции; фильтры `?category_id=`, `?type=`, `?from=`, `?to=` работают в SQL (`WHERE`) | 200, 400 |
| POST | `/transactions` | создать операцию (`amount` > 0, существующая `category_id`, `date` в формате YYYY-MM-DD, `comment`) | 201, 400 |
| PUT | `/transactions/:id` | обновить операцию | 200, 400, 404 |
| DELETE | `/transactions/:id` | удалить операцию | 200, 404 |

Любая ошибка возвращается как JSON вида `{ "error": "текст" }`: 400 при неверных данных, 404 если операции нет, 500 при сбое сервера.

## Проверка без фронтенда

Ниже лог запросов, выполненных через `curl` (Git Bash). Для PowerShell используйте `curl.exe` вместо `curl`
либо расширение Thunder Client в VS Code. Адреса с `?` и `&` берите в кавычки.

```text
$ curl -X GET http://localhost:3001/categories
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Зарплата","type":"income"}]
[HTTP 200]

$ curl -X POST http://localhost:3001/categories -H 'Content-Type: application/json' -d '{"name":"Кафе","type":"expense"}'
{"id":4,"name":"Кафе","type":"expense"}
[HTTP 201]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":12.5,"category_id":1,"date":"2026-03-10","comment":"обед"}'
{"id":1,"amount":12.5,"category_id":1,"date":"2026-03-10","comment":"обед","category_name":"Еда","type":"expense"}
[HTTP 201]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":3000,"category_id":3,"date":"2026-03-01","comment":"аванс"}'
{"id":2,"amount":3000,"category_id":3,"date":"2026-03-01","comment":"аванс","category_name":"Зарплата","type":"income"}
[HTTP 201]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":40,"category_id":2,"date":"2026-03-12"}'
{"id":3,"amount":40,"category_id":2,"date":"2026-03-12","comment":null,"category_name":"Транспорт","type":"expense"}
[HTTP 201]

$ curl -X GET http://localhost:3001/transactions
[{"id":3,"amount":40,"category_id":2,"date":"2026-03-12","comment":null,"category_name":"Транспорт","type":"expense"},{"id":1,"amount":12.5,"category_id":1,"date":"2026-03-10","comment":"обед","category_name":"Еда","type":"expense"},{"id":2,"amount":3000,"category_id":3,"date":"2026-03-01","comment":"аванс","category_name":"Зарплата","type":"income"}]
[HTTP 200]

$ curl -X GET 'http://localhost:3001/transactions?type=expense'
[{"id":3,"amount":40,"category_id":2,"date":"2026-03-12","comment":null,"category_name":"Транспорт","type":"expense"},{"id":1,"amount":12.5,"category_id":1,"date":"2026-03-10","comment":"обед","category_name":"Еда","type":"expense"}]
[HTTP 200]

$ curl -X GET 'http://localhost:3001/transactions?category_id=1&from=2026-03-05&to=2026-03-31'
[{"id":1,"amount":12.5,"category_id":1,"date":"2026-03-10","comment":"обед","category_name":"Еда","type":"expense"}]
[HTTP 200]

$ curl -X PUT http://localhost:3001/transactions/1 -H 'Content-Type: application/json' -d '{"amount":15,"category_id":1,"date":"2026-03-10","comment":"обед и кофе"}'
{"id":1,"amount":15,"category_id":1,"date":"2026-03-10","comment":"обед и кофе","category_name":"Еда","type":"expense"}
[HTTP 200]

$ curl -X DELETE http://localhost:3001/transactions/2
{"success":true}
[HTTP 200]

# --- запросы с ошибками ---
$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":-5,"category_id":1,"date":"2026-03-10"}'
{"error":"amount должен быть числом больше 0"}
[HTTP 400]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":"100","category_id":1,"date":"2026-03-10"}'
{"error":"amount должен быть числом больше 0"}
[HTTP 400]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":10,"category_id":999,"date":"2026-03-10"}'
{"error":"Категории с таким category_id не существует"}
[HTTP 400]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{"amount":10,"category_id":1,"date":"2026-02-31"}'
{"error":"date должна быть корректной датой в формате YYYY-MM-DD"}
[HTTP 400]

$ curl -X POST http://localhost:3001/categories -H 'Content-Type: application/json' -d '{"name":"","type":"income"}'
{"error":"Название категории обязательно"}
[HTTP 400]

$ curl -X POST http://localhost:3001/categories -H 'Content-Type: application/json' -d '{"name":"X","type":"other"}'
{"error":"type должен быть \"income\" или \"expense\""}
[HTTP 400]

$ curl -X POST http://localhost:3001/transactions -H 'Content-Type: application/json' -d '{broken json'
{"error":"Некорректный JSON в теле запроса"}
[HTTP 400]

$ curl -X GET 'http://localhost:3001/transactions?type=abc'
{"error":"type должен быть \"income\" или \"expense\""}
[HTTP 400]

$ curl -X GET 'http://localhost:3001/transactions?from=2026-05-01&to=2026-01-01'
{"error":"from не может быть позже to"}
[HTTP 400]

$ curl -X PUT http://localhost:3001/transactions/999 -H 'Content-Type: application/json' -d '{"amount":10,"category_id":1,"date":"2026-03-10"}'
{"error":"Операция не найдена"}
[HTTP 404]

$ curl -X PUT http://localhost:3001/transactions/1 -H 'Content-Type: application/json' -d '{"amount":0,"category_id":1,"date":"2026-03-10"}'
{"error":"amount должен быть числом больше 0"}
[HTTP 400]

$ curl -X DELETE http://localhost:3001/transactions/999
{"error":"Операция не найдена"}
[HTTP 404]

$ curl -X DELETE http://localhost:3001/transactions/abc
{"error":"id должен быть положительным целым числом"}
[HTTP 400]

$ curl -X GET http://localhost:3001/nothing
{"error":"Маршрут не найден"}
[HTTP 404]
```