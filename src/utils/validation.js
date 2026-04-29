export const validateInn = (value) => {
  if (!value) return 'Введите ИНН';
  const digits = String(value).trim();
  if (!/^\d+$/.test(digits)) return 'ИНН должен содержать только цифры';
  if (digits.length !== 10 && digits.length !== 12) {
    return 'ИНН должен содержать 10 или 12 цифр';
  }

  const checkDigit = (d, coefficients) => {
    const sum = coefficients.reduce(
      (acc, coeff, i) => acc + coeff * Number(d[i]),
      0,
    );
    return (sum % 11) % 10;
  };

  if (digits.length === 10) {
    const n10 = checkDigit(digits, [2, 4, 10, 3, 5, 9, 4, 6, 8]);
    if (n10 !== Number(digits[9])) return 'Введите корректные данные';
    return null;
  }

  const n11 = checkDigit(digits, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
  const n12 = checkDigit(digits, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]);
  if (n11 !== Number(digits[10]) || n12 !== Number(digits[11])) {
    return 'Введите корректные данные';
  }
  return null;
};

export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return 'Выберите диапазон дат';

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Введите корректные данные';
  }

  const now = new Date();
  now.setHours(23, 59, 59, 999);

  if (start > now || end > now) {
    return 'Даты не могут быть в будущем';
  }

  if (start > end) {
    return 'Дата начала не может быть позже даты конца';
  }
  return null;
};

export const validateLimit = (value) => {
  if (value === '' || value == null) return 'Введите количество документов';
  const n = Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n)) {
    return 'Введите целое число';
  }
  if (n < 1 || n > 1000) return 'Допустимо значение от 1 до 1000';
  return null;
};
