// помощники для route handlers

import { NextResponse } from 'next/server'

/** Ответ с ошибкой в формате { error: "текст" } */
export function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status })
}

/** Читает JSON из тела запроса; при пустом или битом теле возвращает { error } */
export async function readJson(request) {
  try {
    return { body: await request.json() }
  } catch {
    return { error: 'Некорректный JSON в теле запроса' }
  }
}