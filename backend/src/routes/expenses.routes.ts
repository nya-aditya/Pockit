import { Router } from "express";
import {
  createExpenseHandler,
  deleteExpenseHandler,
  getExpenseHandler,
  getMonthlyHandler,
  getSummaryHandler,
  listExpensesHandler,
  updateExpenseHandler,
} from "../controllers/expenses.controller.js";

export const expensesRouter = Router();

// Register static sub-routes before /:id
expensesRouter.get("/summary", getSummaryHandler);
expensesRouter.get("/monthly", getMonthlyHandler);

expensesRouter.post("/", createExpenseHandler);
expensesRouter.get("/", listExpensesHandler);
expensesRouter.get("/:id", getExpenseHandler);
expensesRouter.patch("/:id", updateExpenseHandler);
expensesRouter.delete("/:id", deleteExpenseHandler);
