'use client'

// шапка: логотип, навигация через next/link и переключатель темы
// "use client" нужен, потому что здесь есть useState/useEffect и обработчик клика

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const THEME_KEY = 'zen-money:theme'

export default function Header() {
  const pathname = usePathname()
  const [theme, setTheme] = useState('dark')

  // после загрузки узнаём, какую тему поставил скрипт из layout
  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark')
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    setTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // localStorage может быть недоступен (приватный режим) — тема просто не запомнится
    }
  }

  const isAdd = pathname === '/add'

  return (
    <header className="header">
      <Link href="/" className="logo">
        ZEN<span>MONEY</span>
      </Link>

      <nav className="nav" aria-label="Основная навигация">
        <Link href="/" className={`nav__link${isAdd ? '' : ' nav__link--active'}`}>
          Операции
        </Link>
        <Link href="/add" className={`nav__link${isAdd ? ' nav__link--active' : ''}`}>
          Добавить
        </Link>
      </nav>

      <button type="button" className="btn btn--small" onClick={toggleTheme} aria-label="Сменить тему">
        {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
      </button>
    </header>
  )
}