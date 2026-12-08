/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 — нативный модуль (.node-файл), его нельзя "вшивать" в сборку:
  // Next.js должен подключать его как обычный пакет из node_modules
  serverExternalPackages: ['better-sqlite3'],
}

export default nextConfig