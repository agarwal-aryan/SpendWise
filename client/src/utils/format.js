export function currency(value, compact = false) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export function formatDate(value) {
  const dateOnly =
    typeof value === "string"
      ? value.slice(0, 10).split("-").map(Number)
      : null;
  const date =
    dateOnly?.length === 3 && dateOnly.every(Number.isFinite)
      ? new Date(dateOnly[0], dateOnly[1] - 1, dateOnly[2])
      : new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const expenseCategories = [
  "Food",
  "Shopping",
  "Transportation",
  "Education",
  "Entertainment",
  "Healthcare",
  "Bills",
  "Travel",
  "Others",
];
export const incomeCategories = [
  "Salary",
  "Freelancing",
  "Business",
  "Investments",
  "Allowance",
  "Others",
];
