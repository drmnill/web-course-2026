import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom — «ненастоящий браузер» в Node.js: в нём есть document и DOM, но нет окна
    environment: 'jsdom',
    // файл, который запускается перед тестами (подключает jest-dom и очистку DOM)
    setupFiles: './src/test/setup.js',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/**/*.test.{js,jsx}', 'src/test/**'],
    },
  },
})