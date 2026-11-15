import { beforeEach, describe, expect, it } from "vitest";
import { addDemoTransaction, readDemoTransactions, removeDemoTransaction } from "./demo";

describe("Demo without an account", () => {
  beforeEach(() => localStorage.clear());

  it("provides a portfolio without signup or session", () => {
    expect(readDemoTransactions().filter((t) => t.kind === "achat")).toHaveLength(3);
    expect(localStorage.length).toBe(0);
  });

  it("adds and removes operations only in separate demo storage", () => {
    localStorage.setItem("account-transactions", "private");
    addDemoTransaction({ kind: "depot", symbol: null, quantity: 0, price: 0, fees: 0, amount: 123456, trade_date: "2026-11-15" });
    const added = readDemoTransactions().find((t) => t.amount === 123456);
    expect(added).toBeDefined();
    if (!added) throw new Error("Missing demo operation");
    removeDemoTransaction(added.id);
    expect(readDemoTransactions().some((t) => t.amount === 123456)).toBe(false);
    expect(localStorage.getItem("account-transactions")).toBe("private");
  });
});