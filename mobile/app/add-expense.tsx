import { router } from "expo-router";
import React from "react";
import { ExpenseForm } from "../components/ExpenseForm";
import { createExpense } from "../lib/api";

export default function AddExpenseScreen() {
  return (
    <ExpenseForm
      submitLabel="Save Expense"
      autoFocusAmount
      onSubmit={async (input) => {
        await createExpense(input);
        router.back();
      }}
    />
  );
}
