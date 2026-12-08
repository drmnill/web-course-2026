// подключение к SQLite: один файл, который импортируют все route handlers

import Database from 'better-sqlite3'
import path from 'node:path'

// где лежит файл базы
function resolveDbPath() {
  // 1) путь можно задать вручную через переменную окружения DB_PATH
  if (process.env.DB_PATH) return process.env.DB_PATH
  // 2) на Vercel файловая система только для чтения, писать можно лишь в /tmp
  if (process.env.VERCEL) return '/tmp/zen-money.sqlite'
  // 3) локально база лежит в корне проекта
  return path.join(process.cwd(), 'database.sqlite')
}

// открывает базу, создаёт таблицы и стартовые категории (если их ещё нет)
function createDb() {
  const db = new Database(resolveDbPath())
  db.pragma('foreign_keys = ON') // SQLite по умолчанию не проверяет внешние ключи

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

  return db
}

// Возвращает единственное соединение с базой.
// Соединение хранится в globalThis, а не в переменной модуля: в режиме разработки
// Next.js перезагружает модули при каждой правке кода, и без этого соединений
// становилось бы всё больше. Заодно база открывается лениво — при первом запросе,
// а не в момент сборки проекта.
export function getDb() {
  if (!globalThis.__zenMoneyDb) {
    globalThis.__zenMoneyDb = createDb()
  }
  return globalThis.__zenMoneyDb
}