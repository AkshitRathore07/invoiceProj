const CURRENCY_MAP = {
  USD: { symbol: "$", name: "US Dollar", flag: "🇺🇸" },
  EUR: { symbol: "€", name: "Euro", flag: "🇪🇺" },
  GBP: { symbol: "£", name: "British Pound", flag: "🇬🇧" },
  INR: { symbol: "₹", name: "Indian Rupee", flag: "🇮🇳" },
  JPY: { symbol: "¥", name: "Japanese Yen", flag: "🇯🇵" },
  CAD: { symbol: "C$", name: "Canadian Dollar", flag: "🇨🇦" },
  AUD: { symbol: "A$", name: "Australian Dollar", flag: "🇦🇺" },
};

export function formatCurrency(amount, currency = "USD") {
  const curr = CURRENCY_MAP[currency] || CURRENCY_MAP.USD;
  return `${curr.symbol}${Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getCurrencyInfo(currency = "USD") {
  return CURRENCY_MAP[currency] || CURRENCY_MAP.USD;
}

export function getAllCurrencies() {
  return Object.entries(CURRENCY_MAP).map(([code, info]) => ({
    code,
    ...info,
  }));
}

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function isOverdue(dueDate, status) {
  if (status === "PAID") return false;
  return new Date(dueDate) < new Date();
}
