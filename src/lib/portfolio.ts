import { STOCKS, priceOf } from "./market";
export type Tx = { kind: string; symbol: string | null; quantity: number; price: number; fees: number; amount: number };
export type Position = { symbol: string; qty: number; cost: number; value: number; gain: number; sector: string };

export function computePortfolio(txs: Tx[]) {
  const pos = new Map<string, { qty: number; cost: number }>();
  let cash = 0, deposits = 0, dividends = 0, fees = 0, realized = 0;
  for (const t of txs) {
    const q = Number(t.quantity), p = Number(t.price), f = Number(t.fees), a = Number(t.amount);
    fees += f;
    if (t.kind === "depot") { cash += a; deposits += a; }
    else if (t.kind === "retrait") { cash -= a; deposits -= a; }
    else if (t.kind === "dividende") { cash += a; dividends += a; }
    else if (t.kind === "achat" && t.symbol) {
      const c = pos.get(t.symbol) ?? { qty: 0, cost: 0 };
      c.qty += q; c.cost += q * p + f; pos.set(t.symbol, c); cash -= q * p + f;
    } else if (t.kind === "vente" && t.symbol) {
      const c = pos.get(t.symbol) ?? { qty: 0, cost: 0 };
      const avg = c.qty ? c.cost / c.qty : 0;
      realized += q * p - f - avg * q;
      c.qty -= q; c.cost -= avg * q; pos.set(t.symbol, c); cash += q * p - f;
    }
  }
  const positions: Position[] = [...pos.entries()].filter(([, c]) => c.qty > 0).map(([symbol, c]) => {
    const value = c.qty * priceOf(symbol);
    return { symbol, qty: c.qty, cost: c.cost, value, gain: value - c.cost, sector: STOCKS.find((s) => s.symbol === symbol)?.sector ?? "Autre" };
  });
  const invested = positions.reduce((s, p) => s + p.cost, 0);
  const stocksValue = positions.reduce((s, p) => s + p.value, 0);
  const unrealized = stocksValue - invested;
  const totalGain = unrealized + realized + dividends;
  const returnPct = invested > 0 ? (totalGain / invested) * 100 : 0;
  const sectors = new Map<string, number>();
  positions.forEach((p) => sectors.set(p.sector, (sectors.get(p.sector) ?? 0) + p.value));
  return { positions, cash, deposits, dividends, fees, realized, unrealized, stocksValue, total: stocksValue + cash, totalGain, returnPct, sectors: [...sectors.entries()] };
}
