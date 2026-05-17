export const formatMoney = (from?: number, to?: number) => {
  if (!from && !to) {
    return "Зарплата по договоренности";
  }

  const formatter = new Intl.NumberFormat("ru-RU");

  if (from && to) {
    return `${formatter.format(from)} - ${formatter.format(to)} ₽`;
  }

  if (from) {
    return `от ${formatter.format(from)} ₽`;
  }

  return `до ${formatter.format(to || 0)} ₽`;
};

export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("ru-RU") : "";

const employmentTypeLabels: Record<string, string> = {
  FULL_TIME: "Полная занятость",
  PART_TIME: "Частичная занятость",
  HYBRID: "Гибрид",
  REMOTE: "Удаленно",
  INTERNSHIP: "Стажировка"
};

const applicationStatusLabels: Record<string, string> = {
  APPLIED: "Отклик отправлен",
  REVIEWING: "На рассмотрении",
  INTERVIEW: "Собеседование",
  OFFER: "Оффер",
  REJECTED: "Отказ"
};

export const formatEmploymentType = (value?: string) =>
  value ? employmentTypeLabels[value] || value : "";

export const formatApplicationStatus = (value?: string) =>
  value ? applicationStatusLabels[value] || value : "";
