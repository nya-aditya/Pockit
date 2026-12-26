import type { Expense } from "./types";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatINR(value: string | number): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return "₹0";
  const hasDecimals = Math.round(num * 100) % 100 !== 0;
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatMonthYear(month: number, year: number): string {
  return `${MONTH_NAMES[month - 1] ?? ""} ${year}`;
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return `${d} ${SHORT_MONTHS[m - 1] ?? ""} ${y}`;
}

export function formatGroupHeader(dateStr: string, today: string = toLocalDateString()): string {
  if (dateStr === today) return "TODAY";
  const [ty, tm, td] = today.split("-").map(Number);
  if (ty && tm && td) {
    const yesterday = new Date(ty, tm - 1, td - 1);
    if (dateStr === toLocalDateString(yesterday)) return "YESTERDAY";
  }
  return formatDisplayDate(dateStr).toUpperCase();
}

export function groupExpensesByDate(
  expenses: Expense[]
): Array<{ title: string; date: string; data: Expense[] }> {
  const today = toLocalDateString();
  const groups = new Map<string, Expense[]>();
  for (const exp of expenses) {
    const list = groups.get(exp.expenseDate);
    if (list) {
      list.push(exp);
    } else {
      groups.set(exp.expenseDate, [exp]);
    }
  }
  return Array.from(groups.entries()).map(([date, data]) => ({
    title: formatGroupHeader(date, today),
    date,
    data,
  }));
}

export function getGreeting(hour: number = new Date().getHours()): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function percentChange(current: string | number, previous: string | number): number | null {
  const c = Number(current);
  const p = Number(previous);
  if (!Number.isFinite(c) || !Number.isFinite(p) || p <= 0) return null;
  return Math.round(((c - p) / p) * 100);
}
