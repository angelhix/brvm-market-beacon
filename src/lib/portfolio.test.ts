import { describe, it, expect } from "vitest";
import { computePortfolio } from "./portfolio";
const t = (kind: string, symbol: string | null, quantity = 0, price = 0, fees = 0, amount = 0) => ({ kind, symbol, quantity, price, fees, amount });
describe("computePortfolio", () => {
  it("deposits do not count as performance", () => {
    expect(computePortfolio([t("depot", null, 0, 0, 0, 500000)]).totalGain).toBe(0);
  });
  it("includes dividends and fees in gain", () => {
    // buy 10 SNTS at 4000 + 1000 fees; current price 4110 => unrealized 100; +500 dividend
    const r = computePortfolio([t("achat", "SNTS", 10, 4000, 1000), t("dividende", "SNTS", 0, 0, 0, 500)]);
    expect(r.unrealized).toBe(100);
    expect(r.totalGain).toBe(600);
  });
});
