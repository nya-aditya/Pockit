import { Category } from "@prisma/client";
import { z } from "zod";

export const CATEGORIES = [
  Category.Food,
  Category.Travel,
  Category.Shopping,
  Category.Education,
  Category.Health,
  Category.Bills,
  Category.Entertainment,
  Category.Other,
] as const;

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split("-").map(Number);
  const y = parts[0]!;
  const m = parts[1]!;
  const d = parts[2]!;
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

const dateStringSchema = z
  .string()
  .refine(isValidDateString, "Date must be a valid YYYY-MM-DD date");

const amountSchema = z
  .union([z.number(), z.string().trim().min(1)])
  .transform((val) => (typeof val === "string" ? Number(val) : val))
  .refine((val) => Number.isFinite(val), "Amount must be a valid number")
  .refine((val) => val > 0, "Amount must be greater than 0")
  .refine((val) => val <= 9999999999.99, "Amount exceeds maximum allowed value")
  .refine(
    (val) => Math.round(val * 100) === val * 100 || /^\d+(\.\d{1,2})?$/.test(String(val)),
    "Amount can have at most 2 decimal places"
  );

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v.length === 0 ? null : v))
    .nullable()
    .optional();

export const createExpenseSchema = z.object({
  amount: amountSchema,
  category: z.enum(CATEGORIES),
  merchant: optionalText(100),
  note: optionalText(500),
  paymentMethod: optionalText(50),
  expenseDate: dateStringSchema.optional(),
});

export const updateExpenseSchema = z
  .object({
    amount: amountSchema.optional(),
    category: z.enum(CATEGORIES).optional(),
    merchant: optionalText(100),
    note: optionalText(500),
    paymentMethod: optionalText(50),
    expenseDate: dateStringSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid expense ID"),
});

export const listExpensesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  category: z.enum(CATEGORIES).optional(),
  date: dateStringSchema.optional(),
  startDate: dateStringSchema.optional(),
  endDate: dateStringSchema.optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  search: z.string().trim().max(100).optional(),
});

export const summaryQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});

export const monthlyQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
