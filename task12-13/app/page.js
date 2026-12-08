// главная страница "/": список операций и сводка
// сам page.js — серверный компонент, а вся интерактивность живёт в клиентском

import TransactionsView from '@/components/TransactionsView'

export default function HomePage() {
  return <TransactionsView />
}