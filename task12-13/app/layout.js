// корневой layout: оборачивает все страницы (шапка + место для содержимого)

import './globals.css'
import Header from '@/components/Header'

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов',
}

// маленький скрипт ставит сохранённую тему ещё до отрисовки страницы,
// чтобы при обновлении не мигала не та тема
const themeScript = `
  try {
    var theme = localStorage.getItem('zen-money:theme');
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
  } catch (e) {}
`

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: атрибут data-theme меняется скриптом до гидратации
    <html lang="ru" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main className="main">{children}</main>
      </body>
    </html>
  )
}