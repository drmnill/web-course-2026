// Чистая логика игры «Быки и коровы»: без DOM, без document и window.
// Поэтому эти функции можно запускать в Node.js и проверять тестами (Jest).

// ===== Функция 1: генерация секретного числа =====

function generateSecretNumber() {
  const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

  // перемешиваем массив цифр (алгоритм Фишера — Йетса)
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }

  return digits.slice(0, 4).join("");
}

// ===== Функция 2: валидация ввода =====

function validateInput(value) {
  if (value.length !== 4) {
    return { valid: false, message: "Нужно ввести ровно 4 цифры." };
  }

  if (!/^[0-9]{4}$/.test(value)) {
    return { valid: false, message: "Можно вводить только цифры." };
  }

  const uniqueDigits = new Set(value.split(""));
  if (uniqueDigits.size !== 4) {
    return { valid: false, message: "Цифры не должны повторяться." };
  }

  return { valid: true, message: "" };
}

// ===== Функция 3: подсчёт быков и коров =====

function countBullsAndCows(secret, guess) {
  let bulls = 0;
  let cows = 0;

  const secretDigits = secret.split("");
  const guessDigits = guess.split("");

  guessDigits.forEach((digit, index) => {
    if (digit === secretDigits[index]) {
      bulls++;
    } else if (secretDigits.includes(digit)) {
      cows++;
    }
  });

  return { bulls, cows };
}

function declineBulls(n) {
  if (n === 1) return "бык";
  if (n >= 2 && n <= 4) return "быка";
  return "быков";
}

function declineCows(n) {
  if (n === 1) return "корова";
  if (n >= 2 && n <= 4) return "коровы";
  return "коров";
}

// В браузере переменной module нет, и этот блок пропускается: функции остаются
// обычными глобальными и script.js их видит. В Node.js (Jest) они экспортируются.
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    generateSecretNumber,
    validateInput,
    countBullsAndCows,
    declineBulls,
    declineCows,
  };
}