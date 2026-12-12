// Выполняется один раз перед тестами.

import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
// даёт удобные проверки вроде toBeInTheDocument(), toBeChecked(), toHaveTextContent()
import '@testing-library/jest-dom/vitest'

// после каждого теста убираем отрисованные компоненты, чтобы тесты не влияли друг на друга
afterEach(() => {
  cleanup()
})