import type {
  Category,
  Expense,
  ExpenseInput,
  ExpenseListResponse,
  MonthlyResponse,
  SummaryResponse,
} from "./types";

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Couldn't reach Pockit API. Check your connection and try again."
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!res.ok) {
    const errObj =
      json && typeof json === "object" && "error" in json
        ? (json as { error?: { code?: string; message?: string } }).error
        : undefined;
    throw new ApiError(
      res.status,
      errObj?.code ?? "API_ERROR",
      errObj?.message ?? "Request failed. Please try again."
    );
  }

  return json as T;
}

export interface ListExpensesParams {
  page?: number;
  limit?: number;
  category?: Category;
  month?: number;
  year?: number;
  search?: string;
}

export function createExpense(input: ExpenseInput): Promise<Expense> {
  return request<Expense>("/api/expenses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getExpenses(params: ListExpensesParams = {}): Promise<ExpenseListResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.category) qs.set("category", params.category);
  if (params.month) qs.set("month", String(params.month));
  if (params.year) qs.set("year", String(params.year));
  if (params.search?.trim()) qs.set("search", params.search.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request<ExpenseListResponse>(`/api/expenses${suffix}`);
}

export function getExpense(id: string): Promise<Expense> {
  return request<Expense>(`/api/expenses/${encodeURIComponent(id)}`);
}

export function updateExpense(id: string, input: Partial<ExpenseInput>): Promise<Expense> {
  return request<Expense>(`/api/expenses/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteExpense(id: string): Promise<void> {
  return request<void>(`/api/expenses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getSummary(month?: number, year?: number): Promise<SummaryResponse> {
  const qs = new URLSearchParams();
  if (month) qs.set("month", String(month));
  if (year) qs.set("year", String(year));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request<SummaryResponse>(`/api/expenses/summary${suffix}`);
}

export function getMonthlyTotals(year?: number): Promise<MonthlyResponse> {
  const qs = new URLSearchParams();
  if (year) qs.set("year", String(year));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request<MonthlyResponse>(`/api/expenses/monthly${suffix}`);
}
