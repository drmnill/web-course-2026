// всё, что связано с отображением: поиск элементов, отрисовка, чтение форм

const el = {
  message: document.getElementById('message'),
  sumIncome: document.getElementById('sum-income'),
  sumExpense: document.getElementById('sum-expense'),
  sumBalance: document.getElementById('sum-balance'),
  form: document.getElementById('transaction-form'),
  formTitle: document.getElementById('form-title'),
  amount: document.getElementById('amount'),
  type: document.getElementById('type'),
  category: document.getElementById('category'),
  date: document.getElementById('date'),
  comment: document.getElementById('comment'),
  formError: document.getElementById('form-error'),
  submitBtn: document.getElementById('submit-btn'),
  cancelBtn: document.getElementById('cancel-btn'),
  categoryForm: document.getElementById('category-form'),
  categoryName: document.getElementById('category-name'),
  categoryType: document.getElementById('category-type'),
  categoryError: document.getElementById('category-error'),
  filters: document.getElementById('filters'),
  filterCategory: document.getElementById('filter-category'),
  filterType: document.getElementById('filter-type'),
  filterFrom: document.getElementById('filter-from'),
  filterTo: document.getElementById('filter-to'),
  filtersReset: document.getElementById('filters-reset'),
  list: document.getElementById('transactions'),
  themeBtn: document.getElementById('theme-btn'),
}

export { el }

let messageTimer = null

// ===== вспомогательное =====

function formatMoney(value) {
  return value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-')
  return `${day}.${month}.${year}`
}

/** Сегодняшняя дата в формате YYYY-MM-DD (по местному времени) */
export function todayString() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function createOption(value, text) {
  const option = document.createElement('option')
  option.value = value
  option.textContent = text
  return option
}

// ===== сообщения =====

/** Показывает сообщение сверху: type — "error" или "success" */
export function showMessage(text, type = 'error') {
  clearTimeout(messageTimer)
  el.message.textContent = text
  el.message.className = `message message--${type}`
  el.message.hidden = false

  if (type === 'success') {
    messageTimer = setTimeout(() => { el.message.hidden = true }, 3000)
  }
}

export function hideMessage() {
  el.message.hidden = true
}

export function showFormError(target, text) {
  target.textContent = text
  target.hidden = !text
}

// ===== категории =====

/** Список категорий в форме операции: показываем только категории выбранного типа */
export function renderFormCategories(categories, type, selectedId = null) {
  el.category.innerHTML = ''

  for (const category of categories) {
    if (category.type === type) {
      el.category.appendChild(createOption(category.id, category.name))
    }
  }

  if (!el.category.options.length) {
    el.category.appendChild(createOption('', 'Нет категорий этого типа'))
  } else if (selectedId !== null) {
    el.category.value = String(selectedId)
  }
}

/** Список категорий в фильтрах (с пунктом «Все категории») */
export function renderFilterCategories(categories, selectedId = '') {
  el.filterCategory.innerHTML = ''
  el.filterCategory.appendChild(createOption('', 'Все категории'))

  for (const category of categories) {
    const label = `${category.name} (${category.type === 'income' ? 'доход' : 'расход'})`
    el.filterCategory.appendChild(createOption(category.id, label))
  }

  el.filterCategory.value = String(selectedId)
}

// ===== операции =====

function createTransactionCard(tx) {
  const isIncome = tx.type === 'income'

  const card = document.createElement('li')
  card.className = `tx tx--${tx.type}`

  const main = document.createElement('div')
  main.className = 'tx__main'

  const category = document.createElement('span')
  category.className = 'tx__category'
  category.textContent = tx.category_name

  const meta = document.createElement('span')
  meta.className = 'tx__meta'
  meta.textContent = tx.comment ? `${formatDate(tx.date)} · ${tx.comment}` : formatDate(tx.date)

  main.append(category, meta)

  const amount = document.createElement('span')
  amount.className = 'tx__amount'
  amount.textContent = `${isIncome ? '+' : '−'} ${formatMoney(tx.amount)}`

  const actions = document.createElement('div')
  actions.className = 'tx__actions'

  const editBtn = document.createElement('button')
  editBtn.type = 'button'
  editBtn.className = 'btn btn--small'
  editBtn.textContent = 'Изменить'
  editBtn.dataset.action = 'edit'
  editBtn.dataset.id = tx.id

  const deleteBtn = document.createElement('button')
  deleteBtn.type = 'button'
  deleteBtn.className = 'btn btn--small btn--danger'
  deleteBtn.textContent = 'Удалить'
  deleteBtn.dataset.action = 'delete'
  deleteBtn.dataset.id = tx.id

  actions.append(editBtn, deleteBtn)
  card.append(main, amount, actions)
  return card
}

export function renderTransactions(transactions) {
  el.list.innerHTML = ''

  if (transactions.length === 0) {
    const empty = document.createElement('li')
    empty.className = 'empty'
    empty.textContent = 'Операций нет'
    el.list.appendChild(empty)
    return
  }

  for (const tx of transactions) {
    el.list.appendChild(createTransactionCard(tx))
  }
}

/** Сводка считается на клиенте по уже загруженному списку */
export function renderSummary(transactions) {
  const totals = transactions.reduce(
    (sum, tx) => {
      if (tx.type === 'income') sum.income += tx.amount
      else sum.expense += tx.amount
      return sum
    },
    { income: 0, expense: 0 },
  )
  const balance = totals.income - totals.expense

  el.sumIncome.textContent = formatMoney(totals.income)
  el.sumExpense.textContent = formatMoney(totals.expense)
  el.sumBalance.textContent = formatMoney(balance)
  el.sumBalance.classList.toggle('is-positive', balance > 0)
  el.sumBalance.classList.toggle('is-negative', balance < 0)
}

// ===== форма операции =====

export function readTransactionForm() {
  return {
    amount: el.amount.value.trim(),
    type: el.type.value,
    categoryId: el.category.value,
    date: el.date.value,
    comment: el.comment.value.trim(),
  }
}

/** Режим редактирования: форма заполняется данными операции, кнопка меняет подпись */
export function fillTransactionForm(tx, categories) {
  el.type.value = tx.type
  renderFormCategories(categories, tx.type, tx.category_id)
  el.amount.value = tx.amount
  el.date.value = tx.date
  el.comment.value = tx.comment ?? ''

  el.formTitle.textContent = 'Изменить операцию'
  el.submitBtn.textContent = 'Сохранить'
  el.cancelBtn.hidden = false
  showFormError(el.formError, '')
  el.amount.focus()
}

/** Возвращает форму в режим добавления */
export function resetTransactionForm(categories) {
  el.amount.value = ''
  el.comment.value = ''
  el.date.value = todayString()
  renderFormCategories(categories, el.type.value)

  el.formTitle.textContent = 'Новая операция'
  el.submitBtn.textContent = 'Добавить'
  el.cancelBtn.hidden = true
  showFormError(el.formError, '')
}

// ===== фильтры и тема =====

export function readFilters() {
  return {
    category_id: el.filterCategory.value,
    type: el.filterType.value,
    from: el.filterFrom.value,
    to: el.filterTo.value,
  }
}

export function applyFiltersToForm(filters) {
  el.filterType.value = filters.type ?? ''
  el.filterFrom.value = filters.from ?? ''
  el.filterTo.value = filters.to ?? ''
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  el.themeBtn.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'
}