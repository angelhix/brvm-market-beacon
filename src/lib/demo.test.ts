import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  acceptDemoInvitation,
  addDemoTransaction,
  approveDemoProposal,
  createDemoInvitation,
  createDemoPortfolio,
  createDemoPurchaseProposal,
  readDemoMembers,
  readDemoPortfolios,
  readDemoTransactions,
  removeDemoTransaction,
} from "./demo";

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;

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

describe("Demo invitations and unanimous approvals", () => {
  beforeEach(() => localStorage.clear());

  it("creates a seven-day invitation that adds one manager only once", () => {
    const portfolio = createDemoPortfolio("Club des investisseurs");
    const invitation = createDemoInvitation(portfolio.id);
    const validity = Date.parse(invitation.expires_at) - Date.now();

    expect(validity).toBeGreaterThan(WEEK_IN_MS - 1000);
    expect(validity).toBeLessThanOrEqual(WEEK_IN_MS);
    const member = acceptDemoInvitation(invitation.token);
    expect(member.role).toBe("manager");
    expect(readDemoMembers().filter((m) => m.portfolio_id === portfolio.id)).toHaveLength(2);
    expect(() => acceptDemoInvitation(invitation.token)).toThrow("déjà été utilisé");
    expect(readDemoMembers().filter((m) => m.portfolio_id === portfolio.id)).toHaveLength(2);
  });

  it("rejects an expired invitation", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime("2026-12-01T08:00:00.000Z");
      const portfolio = createDemoPortfolio("Portefeuille à inviter");
      const invitation = createDemoInvitation(portfolio.id);
      vi.setSystemTime("2026-12-09T08:00:00.000Z");
      expect(() => acceptDemoInvitation(invitation.token)).toThrow("a expiré");
    } finally {
      vi.useRealTimers();
    }
  });

  it("lets only the portfolio creator generate an invitation", () => {
    const portfolio = createDemoPortfolio("Portefeuille protégé");
    localStorage.setItem("kora-demo-portfolios", JSON.stringify(readDemoPortfolios().map((p) => p.id === portfolio.id ? { ...p, created_by: "another-user" } : p)));
    expect(() => createDemoInvitation(portfolio.id)).toThrow("Seul le créateur");
  });

  it("records a proposed purchase exactly once after unanimous approval", () => {
    const portfolio = createDemoPortfolio("Validation collective");
    const firstManager = acceptDemoInvitation(createDemoInvitation(portfolio.id).token);
    const secondManager = acceptDemoInvitation(createDemoInvitation(portfolio.id).token);
    const transactionCount = readDemoTransactions().length;
    const proposal = createDemoPurchaseProposal({
      portfolio_id: portfolio.id,
      symbol: "SNTS",
      description: "Achat validé par tout le groupe",
      quantity: 2,
      purchase_price: 100,
      target_price: 150,
      fees: 5,
      trade_date: "2026-12-01",
    });

    expect(proposal.status).toBe("pending");
    expect(approveDemoProposal(proposal.id, firstManager.user_id).status).toBe("pending");
    expect(readDemoTransactions()).toHaveLength(transactionCount);
    expect(approveDemoProposal(proposal.id, secondManager.user_id).status).toBe("executed");
    expect(readDemoTransactions()).toHaveLength(transactionCount + 1);
    expect(approveDemoProposal(proposal.id, secondManager.user_id).status).toBe("executed");
    expect(readDemoTransactions()).toHaveLength(transactionCount + 1);
  });
});