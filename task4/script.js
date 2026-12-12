// ===== Состояние игры =====

let secretNumber = "";
let attempts = []; // [{ guess: "1234", bulls: 1, cows: 2 }]
let isGameOver = false;

// ===== Ссылки на DOM =====

const statusEl = document.getElementById("status");
const form = document.getElementById("guess-form");
const input = document.getElementById("guess-input");
const submitBtn = document.getElementById("submit-btn");
const errorMsg = document.getElementById("error-msg");
const attemptsCountEl = document.getElementById("attempts-count");
const historyEl = document.getElementById("history");
const newGameBtn = document.getElementById("new-game-btn");

// Функции generateSecretNumber, validateInput, countBullsAndCows,
// declineBulls и declineCows лежат в logic.js (подключён в index.html раньше этого файла).

// ===== Рендер истории попыток =====

function createHistoryItem(attempt) {
  const li = document.createElement("li");
  li.className = "history__item";

  const code = document.createElement("span");
  code.className = "history__code";
  code.textContent = attempt.guess;

  const result = document.createElement("div");
  result.className = "history__result";

  const dotsWrap = document.createElement("div");
  dotsWrap.className = "history__dots";

  for (let i = 0; i < attempt.bulls; i++) {
    const dot = document.createElement("span");
    dot.className = "history__dot history__dot--bull";
    dotsWrap.appendChild(dot);
  }
  for (let i = 0; i < attempt.cows; i++) {
    const dot = document.createElement("span");
    dot.className = "history__dot history__dot--cow";
    dotsWrap.appendChild(dot);
  }

  const text = document.createElement("span");
  text.textContent = `${attempt.bulls} ${declineBulls(attempt.bulls)}, ${attempt.cows} ${declineCows(attempt.cows)}`;

  result.append(dotsWrap, text);
  li.append(code, result);
  return li;
}

function render() {
  historyEl.innerHTML = "";

  attempts.forEach((attempt) => {
    historyEl.appendChild(createHistoryItem(attempt));
  });

  attemptsCountEl.textContent = attempts.length;
}

// ===== Управление состоянием игры =====

function startNewGame() {
  secretNumber = generateSecretNumber();
  attempts = [];
  isGameOver = false;

  input.value = "";
  input.disabled = false;
  submitBtn.disabled = false;
  errorMsg.classList.remove("guess-form__error--visible");
  statusEl.textContent = "";
  statusEl.classList.remove("vault__status--win");

  render();
  input.focus();

  // console.log(secretNumber); // временно для проверки во время разработки
}

function endGame(attemptsMade) {
  isGameOver = true;
  input.disabled = true;
  submitBtn.disabled = true;
  statusEl.textContent = `Победа! Угадано за ${attemptsMade} попыток.`;
  statusEl.classList.add("vault__status--win");
}

// ===== Обработчик отправки попытки =====

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (isGameOver) return;

  const guess = input.value.trim();
  const validation = validateInput(guess);

  if (!validation.valid) {
    errorMsg.textContent = validation.message;
    errorMsg.classList.add("guess-form__error--visible");
    return;
  }

  errorMsg.classList.remove("guess-form__error--visible");

  const { bulls, cows } = countBullsAndCows(secretNumber, guess);
  attempts.push({ guess, bulls, cows });
  render();

  input.value = "";
  input.focus();

  if (bulls === 4) {
    endGame(attempts.length);
  }
});

input.addEventListener("input", () => {
  errorMsg.classList.remove("guess-form__error--visible");
});

newGameBtn.addEventListener("click", startNewGame);

// ===== Старт игры при загрузке страницы =====

startNewGame();