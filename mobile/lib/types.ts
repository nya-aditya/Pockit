export const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Education",
  "Health",
  "Bills",
  "Entertainment",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_META: Record<Category, { emoji: string; color: string; bg: string }> = {
  Food: { emoji: "🍔", color: "#EA580C", bg: "#FFF7ED" },
  Travel: { emoji: "🚕", color: "#2563EB", bg: "#EFF6FF" },
  Shopping: { emoji: "🛍️", color: "#DB2777", bg: "#FDF2F8" },
  Education: { emoji: "📚", color: "#7C3AED", bg: "#F5F3FF" },
  Health: { emoji: "💊", color: "#059669", bg: "#ECFDF5" },
  Bills: { emoji: "🧾", color: "#D97706", bg: "#FFFBEB" },
  Entertainment: { emoji: "🎬", color: "#0891B2", bg: "#ECFEFF" },
  Other: { emoji: "📦", color: "#4B5563", bg: "#F3F4F6" },
};

export const PAYMENT_METHODS = ["UPI", "Card", "Cash", "Bank Transfer"] as const;

export interface Expense {
  id: string;
  amount: string;
  category: Category;
  merchant: string | null;
  note: string | null;
  paymentMethod: string | null;
  expenseDate: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseInput {
  amount: number;
  category: Category;
  merchant?: string | null;
  note?: string | null;
  paymentMethod?: string | null;
  expenseDate?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ExpenseListResponse {
  data: Expense[];
  pagination: Pagination;
}

export interface CategoryBreakdownItem {
  category: Category;
  amount: string;
  count: number;
}

export interface SummaryResponse {
  month: number;
  year: number;
  todayTotal: string;
  total: string;
  count: number;
  categoryBreakdown: CategoryBreakdownItem[];
  previousMonthTotal: string;
}

export interface MonthlyTotalItem {
  month: number;
  year: number;
  total: string;
  count: number;
}

export interface MonthlyResponse {
  year: number;
  months: MonthlyTotalItem[];
}
