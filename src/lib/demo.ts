import type { Tx } from "./portfolio";

export type DemoTransaction = Tx & { id: string; trade_date: string };
const KEY = "kora-demo-transactions";
export const demoSeed: DemoTransaction[] = [
  { id: "demo-1", trade_date: "2026-01-05", kind: "depot", symbol: null, quantity: 0, price: 0, fees: 0, amount: 2000000 },
  { id: "demo-2", trade_date: "2026-01-06", kind: "achat", symbol: "SNTS", quantity: 100, price: 3700, fees: 3700, amount: 0 },
  { id: "demo-3", trade_date: "2026-01-07", kind: "achat", symbol: "BOAB", quantity: 50, price: 8800, fees: 4400, amount: 0 },
  { id: "demo-4", trade_date: "2026-01-08", kind: "achat", symbol: "PALC", quantity: 40, price: 8000, fees: 3200, amount: 0 },
  { id: "demo-5", trade_date: "2026-06-15", kind: "dividende", symbol: "SNTS", quantity: 0, price: 0, fees: 0, amount: 25000 },
];

export function readDemoTransactions(): DemoTransaction[] {
  const stored = localStorage.getItem(KEY);
  if (stored) {
    try { return JSON.parse(stored); } catch { /* Use initial examples if storage is malformed. */ }
  }
  return structuredClone(demoSeed);
}

export function addDemoTransaction(transaction: Omit<DemoTransaction, "id">) {
  localStorage.setItem(KEY, JSON.stringify([...readDemoTransactions(), { ...transaction, id: crypto.randomUUID() }].sort((a, b) => a.trade_date.localeCompare(b.trade_date))));
}

export function removeDemoTransaction(id: string) {
  localStorage.setItem(KEY, JSON.stringify(readDemoTransactions().filter((t) => t.id !== id)));
}