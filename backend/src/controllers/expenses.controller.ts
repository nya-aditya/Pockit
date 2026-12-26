import type { RequestHandler } from "express";
import {
  createExpenseSchema,
  listExpensesQuerySchema,
  monthlyQuerySchema,
  summaryQuerySchema,
  updateExpenseSchema,
  uuidParamSchema,
} from "../schemas/expense.schema.js";
import * as expenseService from "../services/expense.service.js";

export const createExpenseHandler: RequestHandler = async (req, res) => {
  const input = createExpenseSchema.parse(req.body);
  const expense = await expenseService.createExpense(input);
  res.status(201).json(expense);
};

export const listExpensesHandler: RequestHandler = async (req, res) => {
  const query = listExpensesQuerySchema.parse(req.query);
  const result = await expenseService.listExpenses(query);
  res.json(result);
};

export const getExpenseHandler: RequestHandler = async (req, res) => {
  const { id } = uuidParamSchema.parse(req.params);
  const expense = await expenseService.getExpenseById(id);
  res.json(expense);
};

export const updateExpenseHandler: RequestHandler = async (req, res) => {
  const { id } = uuidParamSchema.parse(req.params);
  const input = updateExpenseSchema.parse(req.body);
  const expense = await expenseService.updateExpense(id, input);
  res.json(expense);
};

export const deleteExpenseHandler: RequestHandler = async (req, res) => {
  const { id } = uuidParamSchema.parse(req.params);
  await expenseService.deleteExpense(id);
  res.status(204).send();
};

export const getSummaryHandler: RequestHandler = async (req, res) => {
  const { month, year } = summaryQuerySchema.parse(req.query);
  const summary = await expenseService.getExpenseSummary(month, year);
  res.json(summary);
};

export const getMonthlyHandler: RequestHandler = async (req, res) => {
  const { year } = monthlyQuerySchema.parse(req.query);
  const result = await expenseService.getMonthlyTotals(year);
  res.json(result);
};
