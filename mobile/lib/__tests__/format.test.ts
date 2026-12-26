import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDisplayDate,
  formatGroupHeader,
  formatINR,
  formatMonthYear,
  groupExpensesByDate,
  percentChange,
} from "../format";
import type { Expense } from "../types";

describe("Mobile formatting & grouping helpers", () => {
  it("formats INR values cleanly", () => {
    assert.equal(formatINR(250), "₹250");
    assert.equal(formatINR("250.50"), "₹250.50");
    assert.equal(formatINR("12450.00"), "₹12,450");
    assert.equal(formatINR("bad"), "₹0");
  });

  it("formats dates and group headers", () => {
    assert.equal(formatMonthYear(12, 2026), "December 2026");
    assert.equal(formatDisplayDate("2026-12-27"), "27 Dec 2026");
    assert.equal(formatGroupHeader("2026-12-27", "2026-12-27"), "TODAY");
    assert.equal(formatGroupHeader("2026-12-26", "2026-12-27"), "YESTERDAY");
    assert.equal(formatGroupHeader("2026-12-20", "2026-12-27"), "20 DEC 2026");
  });

  it("calculates percent change safely", () => {
    assert.equal(percentChange(120, 100), 20);
    assert.equal(percentChange(80, 100), -20);
    assert.equal(percentChange(100, 0), null);
  });

  it("groups expenses by date preserving order", () => {
    const sample: Expense[] = [
      {
        id: "1",
        amount: "250.00",
        category: "Food",
        merchant: "Dominos",
        note: null,
        paymentMethod: "UPI",
        expenseDate: "2026-12-27",
        createdAt: "2026-12-27T10:00:00.000Z",
        updatedAt: "2026-12-27T10:00:00.000Z",
      },
      {
        id: "2",
        amount: "180.00",
        category: "Travel",
        merchant: "Uber",
        note: null,
        paymentMethod: "UPI",
        expenseDate: "2026-12-27",
        createdAt: "2026-12-27T09:00:00.000Z",
        updatedAt: "2026-12-27T09:00:00.000Z",
      },
      {
        id: "3",
        amount: "799.00",
        category: "Shopping",
        merchant: "Amazon",
        note: null,
        paymentMethod: "Card",
        expenseDate: "2026-12-25",
        createdAt: "2026-12-25T15:00:00.000Z",
        updatedAt: "2026-12-25T15:00:00.000Z",
      },
    ];
    const groups = groupExpensesByDate(sample);
    assert.equal(groups.length, 2);
    assert.equal(groups[0]?.data.length, 2);
    assert.equal(groups[1]?.data.length, 1);
  });
});
