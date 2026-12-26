import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { app } from "../app.js";
import { prisma } from "../db.js";

let server: Server;
let baseUrl: string;
const createdIds: string[] = [];

async function api(path: string, init?: RequestInit) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  return { status: res.status, body };
}

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (createdIds.length > 0) {
    await prisma.expense.deleteMany({ where: { id: { in: createdIds } } });
  }
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await prisma.$disconnect();
});

describe("Pockit Expense API", () => {
  it("GET /health returns ok", async () => {
    const res = await api("/health");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: "ok" });
  });

  it("POST /api/expenses creates a valid expense with exact decimals", async () => {
    const res = await api("/api/expenses", {
      method: "POST",
      body: JSON.stringify({
        amount: 250.1,
        category: "Food",
        merchant: "Dominos",
        note: "Dinner",
        paymentMethod: "UPI",
        expenseDate: "2026-12-27",
      }),
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.amount, "250.10");
    assert.equal(res.body.category, "Food");
    assert.equal(res.body.merchant, "Dominos");
    assert.equal(res.body.note, "Dinner");
    assert.equal(res.body.paymentMethod, "UPI");
    assert.equal(res.body.expenseDate, "2026-12-27");
    createdIds.push(res.body.id);
  });

  it("POST /api/expenses accepts minimal payload and defaults expenseDate", async () => {
    const res = await api("/api/expenses", {
      method: "POST",
      body: JSON.stringify({ amount: 120, category: "Travel" }),
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.amount, "120.00");
    assert.equal(res.body.category, "Travel");
    assert.equal(res.body.merchant, null);
    assert.match(res.body.expenseDate, /^\d{4}-\d{2}-\d{2}$/);
    createdIds.push(res.body.id);
  });

  it("POST /api/expenses rejects invalid payloads", async () => {
    const invalidCases = [
      { amount: 0, category: "Food" },
      { amount: -50, category: "Food" },
      { amount: "abc", category: "Food" },
      { amount: 100.123, category: "Food" },
      { amount: 100, category: "Unknown" },
      { amount: 100, category: "Food", expenseDate: "2026-02-31" },
      { category: "Food" },
      { amount: 100 },
    ];
    for (const payload of invalidCases) {
      const res = await api("/api/expenses", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 400, `Expected 400 for ${JSON.stringify(payload)}`);
      assert.equal(res.body.error.code, "VALIDATION_ERROR");
    }
  });

  it("GET /api/expenses lists, filters, searches, and paginates", async () => {
    const extra = await api("/api/expenses", {
      method: "POST",
      body: JSON.stringify({
        amount: 799,
        category: "Shopping",
        merchant: "Amazon",
        expenseDate: "2026-11-15",
      }),
    });
    assert.equal(extra.status, 201);
    createdIds.push(extra.body.id);

    const listDec = await api("/api/expenses?month=12&year=2026&category=Food&limit=10&page=1");
    assert.equal(listDec.status, 200);
    assert.ok(listDec.body.data.length >= 1);
    assert.ok(listDec.body.data.every((e: { category: string }) => e.category === "Food"));
    assert.equal(listDec.body.pagination.page, 1);

    const searchRes = await api("/api/expenses?search=domin");
    assert.equal(searchRes.status, 200);
    assert.ok(
      searchRes.body.data.some((e: { merchant: string | null }) => e.merchant === "Dominos")
    );
  });

  it("GET /api/expenses/:id returns an expense and 404 when missing", async () => {
    const id = createdIds[0]!;
    const found = await api(`/api/expenses/${id}`);
    assert.equal(found.status, 200);
    assert.equal(found.body.id, id);

    const missing = await api("/api/expenses/00000000-0000-4000-8000-000000000000");
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, "NOT_FOUND");

    const badId = await api("/api/expenses/not-a-uuid");
    assert.equal(badId.status, 400);
    assert.equal(badId.body.error.code, "VALIDATION_ERROR");
  });

  it("PATCH /api/expenses/:id updates partial fields and validates", async () => {
    const id = createdIds[0]!;
    const updated = await api(`/api/expenses/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ amount: 300.5, note: "Dinner + dessert" }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.amount, "300.50");
    assert.equal(updated.body.note, "Dinner + dessert");
    assert.equal(updated.body.category, "Food");

    const empty = await api(`/api/expenses/${id}`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    assert.equal(empty.status, 400);

    const missing = await api("/api/expenses/00000000-0000-4000-8000-000000000000", {
      method: "PATCH",
      body: JSON.stringify({ amount: 50 }),
    });
    assert.equal(missing.status, 404);
  });

  it("GET /api/expenses/summary returns totals and category breakdown", async () => {
    const dec = await api("/api/expenses/summary?month=12&year=2026");
    assert.equal(dec.status, 200);
    assert.equal(dec.body.month, 12);
    assert.equal(dec.body.year, 2026);
    assert.ok(Number(dec.body.total) >= 300.5);
    assert.ok(Number(dec.body.previousMonthTotal) >= 799);
    assert.ok(Array.isArray(dec.body.categoryBreakdown));

    const empty = await api("/api/expenses/summary?month=1&year=2001");
    assert.equal(empty.status, 200);
    assert.equal(empty.body.total, "0.00");
    assert.equal(empty.body.count, 0);
    assert.deepEqual(empty.body.categoryBreakdown, []);
  });

  it("GET /api/expenses/monthly returns 12 months for the year", async () => {
    const res = await api("/api/expenses/monthly?year=2026");
    assert.equal(res.status, 200);
    assert.equal(res.body.year, 2026);
    assert.equal(res.body.months.length, 12);
  });

  it("DELETE /api/expenses/:id deletes expense and returns 404 when missing", async () => {
    const id = createdIds.pop()!;
    const del = await api(`/api/expenses/${id}`, { method: "DELETE" });
    assert.equal(del.status, 204);

    const again = await api(`/api/expenses/${id}`, { method: "DELETE" });
    assert.equal(again.status, 404);
    assert.equal(again.body.error.code, "NOT_FOUND");
  });
});
