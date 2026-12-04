// подключение к SQLite: создаёт файл базы, таблицы и стартовые категории

import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// файл базы лежит рядом с этим файлом, независимо от того, откуда запущен сервер
const dbPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'database.sqlite')

const db = new Database(dbPath)
db.pragma('foreign_keys = ON') // SQLite по умолчанию не проверяет внешние ключи

// таблицы создаются только если их ещё нет
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`)

// стартовые категории, чтобы фронтенду сразу было с чем работать
const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get()

if (count === 0) {
  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
  const seed = [
    ['Еда', 'expense'],
    ['Транспорт', 'expense'],
    ['Зарплата', 'income'],
  ]
  for (const [name, type] of seed) {
    insert.run(name, type)
  }
}

export default db
