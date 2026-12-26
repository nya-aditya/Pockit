import { Prisma, type Expense } from "@prisma/client";
import { prisma } from "../db.js";
import { AppError } from "../middleware/error-handler.js";
import type {
  CreateExpenseInput,
  ListExpensesQuery,
  UpdateExpenseInput,
} from "../schemas/expense.schema.js";

export interface SerializedExpense {
  id: string;
  amount: string;
  category: string;
  merchant: string | null;
  note: string | null;
  paymentMethod: string | null;
  expenseDate: string;
  createdAt: string;
  updatedAt: string;
}

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function serializeExpense(expense: Expense): SerializedExpense {
  return {
    id: expense.id,
    amount: expense.amount.toFixed(2),
    category: expense.category,
    merchant: expense.merchant,
    note: expense.note,
    paymentMethod: expense.paymentMethod,
    expenseDate: formatDateOnly(expense.expenseDate),
    createdAt: expense.createdAt.toISOString(),
    updatedAt: expense.updatedAt.toISOString(),
  };
}

function monthRange(year: number, month: number): { gte: Date; lt: Date } {
  const gte = new Date(Date.UTC(year, month - 1, 1));
  const lt = new Date(Date.UTC(year, month, 1));
  return { gte, lt };
}

export async function createExpense(input: CreateExpenseInput): Promise<SerializedExpense> {
  const expenseDate = input.expenseDate
    ? parseDateOnly(input.expenseDate)
    : parseDateOnly(toLocalDateString(new Date()));

  const expense = await prisma.expense.create({
    data: {
      amount: new Prisma.Decimal(input.amount.toFixed(2)),
      category: input.category,
      merchant: input.merchant ?? null,
      note: input.note ?? null,
      paymentMethod: input.paymentMethod ?? null,
      expenseDate,
    },
  });

  return serializeExpense(expense);
}

export async function listExpenses(query: ListExpensesQuery) {
  const where: Prisma.ExpenseWhereInput = {};

  if (query.category) {
    where.category = query.category;
  }

  if (query.date) {
    where.expenseDate = parseDateOnly(query.date);
  } else if (query.startDate || query.endDate) {
    const range: Prisma.DateTimeFilter = {};
    if (query.startDate) range.gte = parseDateOnly(query.startDate);
    if (query.endDate) range.lte = parseDateOnly(query.endDate);
    where.expenseDate = range;
  } else if (query.year && query.month) {
    where.expenseDate = monthRange(query.year, query.month);
  } else if (query.year) {
    where.expenseDate = {
      gte: new Date(Date.UTC(query.year, 0, 1)),
      lt: new Date(Date.UTC(query.year + 1, 0, 1)),
    };
  } else if (query.month) {
    where.expenseDate = monthRange(new Date().getFullYear(), query.month);
  }

  if (query.search) {
    where.OR = [
      { merchant: { contains: query.search, mode: "insensitive" } },
      { note: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
      skip,
      take: query.limit,
    }),
    prisma.expense.count({ where }),
  ]);

  return {
    data: items.map(serializeExpense),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getExpenseById(id: string): Promise<SerializedExpense> {
  const expense = await prisma.expense.findUnique({ where: { id } });
  if (!expense) {
    throw new AppError(404, "NOT_FOUND", "Expense not found");
  }
  return serializeExpense(expense);
}

export async function updateExpense(
  id: string,
  input: UpdateExpenseInput
): Promise<SerializedExpense> {
  const data: Prisma.ExpenseUpdateInput = {};

  if (input.amount !== undefined) {
    data.amount = new Prisma.Decimal(input.amount.toFixed(2));
  }
  if (input.category !== undefined) data.category = input.category;
  if (input.merchant !== undefined) data.merchant = input.merchant;
  if (input.note !== undefined) data.note = input.note;
  if (input.paymentMethod !== undefined) data.paymentMethod = input.paymentMethod;
  if (input.expenseDate !== undefined) data.expenseDate = parseDateOnly(input.expenseDate);

  const expense = await prisma.expense.update({ where: { id }, data });
  return serializeExpense(expense);
}

export async function deleteExpense(id: string): Promise<void> {
  await prisma.expense.delete({ where: { id } });
}

export async function getExpenseSummary(month?: number, year?: number) {
  const now = new Date();
  const targetYear = year ?? now.getFullYear();
  const targetMonth = month ?? now.getMonth() + 1;
  const currentRange = monthRange(targetYear, targetMonth);

  const prevYear = targetMonth === 1 ? targetYear - 1 : targetYear;
  const prevMonth = targetMonth === 1 ? 12 : targetMonth - 1;
  const prevRange = monthRange(prevYear, prevMonth);

  const today = parseDateOnly(toLocalDateString(now));

  const [currentAgg, prevAgg, todayAgg, grouped] = await Promise.all([
    prisma.expense.aggregate({
      where: { expenseDate: currentRange },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.expense.aggregate({
      where: { expenseDate: prevRange },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: { expenseDate: today },
      _sum: { amount: true },
    }),
    prisma.expense.groupBy({
      by: ["category"],
      where: { expenseDate: currentRange },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  const categoryBreakdown = grouped
    .map((row) => ({
      category: row.category,
      amount: (row._sum.amount ?? new Prisma.Decimal(0)).toFixed(2),
      count: row._count,
    }))
    .sort((a, b) => Number(b.amount) - Number(a.amount));

  return {
    month: targetMonth,
    year: targetYear,
    todayTotal: (todayAgg._sum.amount ?? new Prisma.Decimal(0)).toFixed(2),
    total: (currentAgg._sum.amount ?? new Prisma.Decimal(0)).toFixed(2),
    count: currentAgg._count,
    categoryBreakdown,
    previousMonthTotal: (prevAgg._sum.amount ?? new Prisma.Decimal(0)).toFixed(2),
  };
}

export async function getMonthlyTotals(year?: number) {
  const targetYear = year ?? new Date().getFullYear();
  const expenses = await prisma.expense.findMany({
    where: {
      expenseDate: {
        gte: new Date(Date.UTC(targetYear, 0, 1)),
        lt: new Date(Date.UTC(targetYear + 1, 0, 1)),
      },
    },
    select: { amount: true, expenseDate: true },
  });

  const totals = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    year: targetYear,
    totalCents: 0,
    count: 0,
  }));

  for (const exp of expenses) {
    const m = exp.expenseDate.getUTCMonth();
    const bucket = totals[m]!;
    // ponytail: integer-paise accumulation avoids floating drift; swap to SQL DATE_TRUNC if >50k rows/year
    bucket.totalCents += Math.round(Number(exp.amount.toString()) * 100);
    bucket.count += 1;
  }

  return {
    year: targetYear,
    months: totals.reverse().map((b) => ({
      month: b.month,
      year: b.year,
      total: (b.totalCents / 100).toFixed(2),
      count: b.count,
    })),
  };
}
