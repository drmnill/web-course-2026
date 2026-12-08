// страница "/add": форма добавления операции (и новой категории)

import AddTransaction from '@/components/AddTransaction'

export const metadata = {
  title: 'Добавить операцию — Zen-Money',
}

export default function AddPage() {
  return <AddTransaction />
}