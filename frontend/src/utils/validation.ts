const fullNamePattern = /^[A-Za-zА-Яа-яЁё]+(?:[ '-][A-Za-zА-Яа-яЁё]+)+$/u;

export const isValidFullName = (value: string) => fullNamePattern.test(value.trim());

export const validateFullName = (value: string) => {
  if (!value.trim()) {
    return "Укажи имя и фамилию";
  }

  if (!isValidFullName(value)) {
    return "Укажи реальное имя и фамилию без цифр";
  }

  return null;
};

export const normalizePhoneCountryCode = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits ? `+${digits}` : "";
};

export const normalizeLocalPhone = (value: string) => value.replace(/\D/g, "");

export const buildInternationalPhone = (countryCode: string, localPhone: string) => {
  const code = normalizePhoneCountryCode(countryCode);
  const local = normalizeLocalPhone(localPhone);

  if (!code || !local) {
    return "";
  }

  return `${code}${local}`;
};

export const splitPhoneForForm = (phone?: string, phoneCountryCode?: string) => {
  const normalizedCode = normalizePhoneCountryCode(phoneCountryCode || "");
  const normalizedPhone = phone?.replace(/\s+/g, "").trim() || "";

  if (!normalizedPhone) {
    return {
      phoneCountryCode: normalizedCode,
      phoneLocal: ""
    };
  }

  if (normalizedCode && normalizedPhone.startsWith(normalizedCode)) {
    return {
      phoneCountryCode: normalizedCode,
      phoneLocal: normalizedPhone.slice(normalizedCode.length)
    };
  }

  return {
    phoneCountryCode: normalizedCode,
    phoneLocal: normalizedPhone.startsWith("+") ? normalizedPhone.replace(/^\+\d{1,4}/, "") : normalizedPhone
  };
};

export const validatePhoneSelection = (countryCode: string, localPhone: string) => {
  const code = normalizePhoneCountryCode(countryCode);
  const local = normalizeLocalPhone(localPhone);

  if (!code && !local) {
    return null;
  }

  if (!code) {
    return "Выбери код страны";
  }

  if (local.length < 6 || local.length > 14) {
    return "Укажи реальный номер телефона";
  }

  const totalDigits = `${code}${local}`.replace(/\D/g, "").length;

  if (totalDigits < 8 || totalDigits > 15) {
    return "Укажи реальный номер телефона";
  }

  return null;
};
