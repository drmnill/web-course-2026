// точка входа: состояние приложения и обработчики событий

import {
  createCategory,
  createTransaction,
  deleteTransaction,
  getCategories,
  getTransactions,
  updateTransaction,
} from './api.js'
import {
  applyFiltersToForm,
  applyTheme,
  el,
  fillTransactionForm,
  hideMessage,
  readFilters,
  readTransactionForm,
  renderFilterCategories,
  renderFormCategories,
  renderSummary,
  renderTransactions,
  resetTransactionForm,
  showFormError,
  showMessage,
  todayString,
} from './ui.js'

const SETTINGS_KEY = 'zen-money:settings'

const state = {
  categories: [],
  transactions: [],
  editingId: null, // id операции, которую сейчас редактируем (null — режим добавления)
}

// ===== настройки интерфейса в localStorage (сами данные хранятся только на сервере) =====

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {}
  } catch (error) {
    return {}
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (error) {
    // хранилище недоступно, приложение работает и без него
  }
}

const settings = loadSettings()

// ===== загрузка данных =====

// запрашивает операции у сервера с текущими фильтрами и перерисовывает список и сводку
async function loadTransactions() {
  try {
    state.transactions = await getTransactions(readFilters())
    renderTransactions(state.transactions)
    renderSummary(state.transactions)
  } catch (error) {
    showMessage(error.message)
  }
}

async function loadCategories() {
  state.categories = await getCategories()
  renderFormCategories(state.categories, el.type.value)
  renderFilterCategories(state.categories, readFilters().category_id)
}

// ===== валидация формы на клиенте (сервер всё равно проверяет заново) =====

function validateForm(data) {
  const amount = Number(data.amount)

  if (data.amount === '' || !Number.isFinite(amount) || amount <= 0) {
    return 'Введите сумму больше 0'
  }
  if (!data.categoryId) return 'Выберите категорию'
  if (!data.date) return 'Укажите дату'
  return ''
}

// ===== обработчики =====

// добавление или сохранение операции
el.form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const data = readTransactionForm()
  const problem = validateForm(data)
  showFormError(el.formError, problem)
  if (problem) return

  const payload = {
    amount: Number(data.amount),
    category_id: Number(data.categoryId),
    date: data.date,
    comment: data.comment,
  }

  try {
    if (state.editingId === null) {
      await createTransaction(payload)
      showMessage('Операция добавлена', 'success')
    } else {
      await updateTransaction(state.editingId, payload)
      showMessage('Операция обновлена', 'success')
    }

    state.editingId = null
    resetTransactionForm(state.categories)
    await loadTransactions()
  } catch (error) {
    showMessage(error.message)
  }
})

// смена типа в форме: показываем категории только этого типа
el.type.addEventListener('change', () => {
  renderFormCategories(state.categories, el.type.value)
})

el.cancelBtn.addEventListener('click', () => {
  state.editingId = null
  resetTransactionForm(state.categories)
})

// кнопки «Изменить» и «Удалить» в карточках (один обработчик на весь список)
el.list.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]')
  if (!button) return

  const id = Number(button.dataset.id)

  if (button.dataset.action === 'edit') {
    const tx = state.transactions.find((item) => item.id === id)
    if (!tx) return
    state.editingId = id
    fillTransactionForm(tx, state.categories)
    return
  }

  if (!confirm('Удалить операцию?')) return

  try {
    await deleteTransaction(id)
    if (state.editingId === id) {
      state.editingId = null
      resetTransactionForm(state.categories)
    }
    showMessage('Операция удалена', 'success')
  } catch (error) {
    showMessage(error.message) // например, 404, если операцию уже удалили
  }
  await loadTransactions()
})

// создание своей категории
el.categoryForm.addEventListener('submit', async (event) => {
  event.preventDefault()

  const name = el.categoryName.value.trim()
  if (!name) {
    showFormError(el.categoryError, 'Введите название категории')
    return
  }
  showFormError(el.categoryError, '')

  try {
    await createCategory({ name, type: el.categoryType.value })
    el.categoryName.value = ''
    await loadCategories()
    showMessage('Категория создана', 'success')
  } catch (error) {
    showMessage(error.message)
  }
})

// фильтры: любое изменение отправляет новый запрос на сервер
function handleFiltersChange() {
  saveSettings({ ...settings, filters: readFilters() })
  settings.filters = readFilters()
  hideMessage()
  loadTransactions()
}

el.filters.addEventListener('change', handleFiltersChange)

el.filtersReset.addEventListener('click', () => {
  el.filters.reset()
  handleFiltersChange()
})

el.themeBtn.addEventListener('click', () => {
  settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  applyTheme(settings.theme)
  saveSettings(settings)
})

// ===== запуск =====

async function init() {
  applyTheme(settings.theme ?? 'dark')
  applyFiltersToForm(settings.filters ?? {})
  el.date.value = todayString()

  try {
    await loadCategories()
    // категория из сохранённого фильтра выбирается после загрузки списка категорий
    if (settings.filters?.category_id) {
      el.filterCategory.value = settings.filters.category_id
    }
  } catch (error) {
    showMessage(error.message)
  }

  await loadTransactions()
}

init()