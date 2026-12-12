// Юнит-тесты чистой логики игры «Быки и коровы» (Jest).
// Запуск: npm test

const {
  generateSecretNumber,
  validateInput,
  countBullsAndCows,
  declineBulls,
  declineCows,
} = require("./logic");

// ===== countBullsAndCows: подсчёт быков и коров =====

describe("countBullsAndCows", () => {
  test("обычный случай: 2 быка и 2 коровы", () => {
    // 1 и 2 стоят на своих местах, 4 и 3 есть в числе, но на других местах
    expect(countBullsAndCows("1234", "1243")).toEqual({ bulls: 2, cows: 2 });
  });

  test("краевой случай: полное совпадение, 4 быка и 0 коров", () => {
    expect(countBullsAndCows("1234", "1234")).toEqual({ bulls: 4, cows: 0 });
  });

  test("нет совпадений: 0 быков и 0 коров", () => {
    expect(countBullsAndCows("1234", "5678")).toEqual({ bulls: 0, cows: 0 });
  });

  test("краевой случай: все цифры угаданы, но на чужих местах, 0 быков и 4 коровы", () => {
    expect(countBullsAndCows("1234", "4321")).toEqual({ bulls: 0, cows: 4 });
  });

  test("один бык, остальные цифры мимо", () => {
    expect(countBullsAndCows("1234", "1567")).toEqual({ bulls: 1, cows: 0 });
  });

  test("одна корова, остальные цифры мимо", () => {
    expect(countBullsAndCows("1234", "5671")).toEqual({ bulls: 0, cows: 1 });
  });

  test("ноль в начале числа обрабатывается как обычная цифра (числа это строки)", () => {
    expect(countBullsAndCows("0123", "0123")).toEqual({ bulls: 4, cows: 0 });
    expect(countBullsAndCows("0123", "3210")).toEqual({ bulls: 0, cows: 4 });
  });

  test("сумма быков и коров никогда не больше 4", () => {
    const { bulls, cows } = countBullsAndCows("9876", "6789");
    expect(bulls + cows).toBeLessThanOrEqual(4);
  });
});

// ===== validateInput: проверка ввода, в том числе некорректные данные =====

describe("validateInput", () => {
  test("корректный ввод: 4 разные цифры", () => {
    expect(validateInput("1234")).toEqual({ valid: true, message: "" });
  });

  test("корректный ввод с нулём в начале", () => {
    expect(validateInput("0123").valid).toBe(true);
  });

  test("слишком короткий ввод", () => {
    expect(validateInput("123")).toEqual({
      valid: false,
      message: "Нужно ввести ровно 4 цифры.",
    });
  });

  test("слишком длинный ввод", () => {
    expect(validateInput("12345").valid).toBe(false);
  });

  test("пустая строка", () => {
    expect(validateInput("")).toEqual({
      valid: false,
      message: "Нужно ввести ровно 4 цифры.",
    });
  });

  test("буквы вместо цифр", () => {
    expect(validateInput("12a4")).toEqual({
      valid: false,
      message: "Можно вводить только цифры.",
    });
  });

  test("пробел внутри числа", () => {
    expect(validateInput("12 4").message).toBe("Можно вводить только цифры.");
  });

  test("повторяющиеся цифры", () => {
    expect(validateInput("1123")).toEqual({
      valid: false,
      message: "Цифры не должны повторяться.",
    });
  });
});

// ===== generateSecretNumber: случайное секретное число =====

describe("generateSecretNumber", () => {
  test("всегда возвращает строку из 4 цифр", () => {
    for (let i = 0; i < 200; i++) {
      expect(generateSecretNumber()).toMatch(/^[0-9]{4}$/);
    }
  });

  test("цифры в числе никогда не повторяются", () => {
    for (let i = 0; i < 200; i++) {
      const digits = generateSecretNumber().split("");
      expect(new Set(digits).size).toBe(4);
    }
  });

  test("сгенерированное число проходит собственную валидацию", () => {
    for (let i = 0; i < 100; i++) {
      expect(validateInput(generateSecretNumber()).valid).toBe(true);
    }
  });

  test("при подменённом Math.random результат предсказуем", () => {
    // spyOn подменяет Math.random на время теста, тест перестаёт зависеть от случайности
    const spy = jest.spyOn(Math, "random").mockReturnValue(0);
    const first = generateSecretNumber();
    const second = generateSecretNumber();
    spy.mockRestore();

    expect(first).toBe(second);
    expect(first).toMatch(/^[0-9]{4}$/);
  });

  test("угадывание собственного числа даёт 4 быка (связка двух функций)", () => {
    const secret = generateSecretNumber();
    expect(countBullsAndCows(secret, secret)).toEqual({ bulls: 4, cows: 0 });
  });
});

// ===== declineBulls / declineCows: склонение слов =====

describe("склонение слов", () => {
  test.each([
    [0, "быков"],
    [1, "бык"],
    [2, "быка"],
    [3, "быка"],
    [4, "быка"],
  ])("declineBulls(%i) → «%s»", (count, word) => {
    expect(declineBulls(count)).toBe(word);
  });

  test.each([
    [0, "коров"],
    [1, "корова"],
    [2, "коровы"],
    [3, "коровы"],
    [4, "коровы"],
  ])("declineCows(%i) → «%s»", (count, word) => {
    expect(declineCows(count)).toBe(word);
  });
});