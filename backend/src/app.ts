import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { expensesRouter } from "./routes/expenses.routes.js";

export const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/expenses", expensesRouter);

app.use(notFoundHandler);
app.use(errorHandler);
