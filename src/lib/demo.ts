import type { Tx } from "./portfolio";

export const DEMO_USER_ID = "demo-user";
export const DEMO_PORTFOLIO_ID = "demo-portfolio";
export type DemoTransaction = Tx & {
  id: string;
  trade_date: string;
  portfolio_id?: string | null;
  description?: string;
  target_price?: number;
};
export type DemoPortfolio = { id: string; name: string; created_by: string; created_at: string };
export type DemoMember = { id: string; portfolio_id: string; user_id: string; email: string; role: string; created_at: string };
export type DemoInvitation = { token: string; portfolio_id: string; expires_at: string; accepted_at: string | null };
export type DemoProposal = {
  id: string;
  portfolio_id: string;
  proposed_by: string;
  symbol: string;
  description: string;
  quantity: number;
  purchase_price: number;
  target_price: number;
  fees: number;
  trade_date: string;
  status: "pending" | "executed";
  created_at: string;
  executed_at: string | null;
  approvals: string[];
};

const TX_KEY = "kora-demo-transactions";
const PORTFOLIO_KEY = "kora-demo-portfolios";
const MEMBER_KEY = "kora-demo-members";
const PROPOSAL_KEY = "kora-demo-proposals";
const INVITATION_KEY = "kora-demo-invitations";
const now = "2026-01-01T09:00:00.000Z";

export const demoSeed: DemoTransaction[] = [
  { id: "demo-1", trade_date: "2026-01-05", kind: "depot", symbol: null, quantity: 0, price: 0, fees: 0, amount: 2000000, portfolio_id: DEMO_PORTFOLIO_ID, description: "Apport initial", target_price: 0 },
  { id: "demo-2", trade_date: "2026-01-06", kind: "achat", symbol: "SNTS", quantity: 100, price: 3700, fees: 3700, amount: 0, portfolio_id: DEMO_PORTFOLIO_ID, description: "Croissance du réseau télécom", target_price: 4500 },
  { id: "demo-3", trade_date: "2026-01-07", kind: "achat", symbol: "BOAB", quantity: 50, price: 8800, fees: 4400, amount: 0, portfolio_id: DEMO_PORTFOLIO_ID, description: "Exposition au secteur bancaire", target_price: 10200 },
  { id: "demo-4", trade_date: "2026-01-08", kind: "achat", symbol: "PALC", quantity: 40, price: 8000, fees: 3200, amount: 0, portfolio_id: DEMO_PORTFOLIO_ID, description: "Potentiel de dividendes", target_price: 9000 },
  { id: "demo-5", trade_date: "2026-06-15", kind: "dividende", symbol: "SNTS", quantity: 0, price: 0, fees: 0, amount: 25000, portfolio_id: DEMO_PORTFOLIO_ID, description: "Coupon annuel", target_price: 0 },
];

const portfolioSeed: DemoPortfolio[] = [{ id: DEMO_PORTFOLIO_ID, name: "Portefeuille familial", created_by: DEMO_USER_ID, created_at: now }];
const memberSeed: DemoMember[] = [
  { id: "demo-member-1", portfolio_id: DEMO_PORTFOLIO_ID, user_id: DEMO_USER_ID, email: "toi@demo.local", role: "owner", created_at: now },
  { id: "demo-member-2", portfolio_id: DEMO_PORTFOLIO_ID, user_id: "demo-awa", email: "awa@demo.local", role: "manager", created_at: now },
  { id: "demo-member-3", portfolio_id: DEMO_PORTFOLIO_ID, user_id: "demo-moussa", email: "moussa@demo.local", role: "manager", created_at: now },
];
const proposalSeed: DemoProposal[] = [{
  id: "demo-proposal-1", portfolio_id: DEMO_PORTFOLIO_ID, proposed_by: DEMO_USER_ID,
  symbol: "ORAC", description: "Renforcer la part des télécoms après la publication des résultats.",
  quantity: 20, purchase_price: 19000, target_price: 23000, fees: 3800,
  trade_date: "2026-11-30", status: "pending", created_at: now, executed_at: null, approvals: [DEMO_USER_ID],
}];

function readStored<T>(key: string, seed: T[]): T[] {
  const stored = localStorage.getItem(key);
  if (stored) {
    try { return JSON.parse(stored) as T[]; } catch { /* Use initial examples if storage is malformed. */ }
  }
  return structuredClone(seed);
}
function writeStored<T>(key: string, rows: T[]) { localStorage.setItem(key, JSON.stringify(rows)); }

export const readDemoTransactions = () => readStored(TX_KEY, demoSeed);
export const readDemoPortfolios = () => readStored(PORTFOLIO_KEY, portfolioSeed);
export const readDemoMembers = () => readStored(MEMBER_KEY, memberSeed);
export const readDemoProposals = () => readStored(PROPOSAL_KEY, proposalSeed);

export function addDemoTransaction(transaction: Omit<DemoTransaction, "id">) {
  writeStored(TX_KEY, [...readDemoTransactions(), { ...transaction, id: crypto.randomUUID() }].sort((a, b) => a.trade_date.localeCompare(b.trade_date)));
}
export function removeDemoTransaction(id: string) {
  writeStored(TX_KEY, readDemoTransactions().filter((t) => t.id !== id));
}
export function createDemoPortfolio(name: string) {
  const portfolio: DemoPortfolio = { id: crypto.randomUUID(), name: name.trim(), created_by: DEMO_USER_ID, created_at: new Date().toISOString() };
  writeStored(PORTFOLIO_KEY, [...readDemoPortfolios(), portfolio]);
  const member: DemoMember = { id: crypto.randomUUID(), portfolio_id: portfolio.id, user_id: DEMO_USER_ID, email: "toi@demo.local", role: "owner", created_at: portfolio.created_at };
  writeStored(MEMBER_KEY, [...readDemoMembers(), member]);
  return portfolio;
}
export function addDemoMember(portfolioId: string, email: string) {
  const portfolio = readDemoPortfolios().find((p) => p.id === portfolioId);
  if (portfolio?.created_by !== DEMO_USER_ID) throw new Error("Seul le créateur peut inviter des gestionnaires");
  const members = readDemoMembers();
  if (members.some((m) => m.portfolio_id === portfolioId && m.email.toLowerCase() === email.trim().toLowerCase())) {
    throw new Error("Cette personne est déjà membre du portefeuille");
  }
  const member: DemoMember = { id: crypto.randomUUID(), portfolio_id: portfolioId, user_id: crypto.randomUUID(), email: email.trim(), role: "manager", created_at: new Date().toISOString() };
  writeStored(MEMBER_KEY, [...members, member]);
  return member;
}
export function createDemoInvitation(portfolioId: string) {
  const portfolio = readDemoPortfolios().find((p) => p.id === portfolioId);
  if (!portfolio) throw new Error("Portefeuille introuvable");
  if (portfolio.created_by !== DEMO_USER_ID) throw new Error("Seul le créateur peut générer un lien d’invitation");
  const invitation: DemoInvitation = {
    token: crypto.randomUUID(),
    portfolio_id: portfolioId,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    accepted_at: null,
  };
  writeStored(INVITATION_KEY, [...readStored<DemoInvitation>(INVITATION_KEY, []), invitation]);
  return invitation;
}
export function acceptDemoInvitation(token: string) {
  if (!token) throw new Error("Le lien ne contient aucune invitation");
  const invitations = readStored<DemoInvitation>(INVITATION_KEY, []);
  const invitation = invitations.find((item) => item.token === token);
  if (!invitation) throw new Error("Ce lien d’invitation est invalide");
  if (invitation.accepted_at) throw new Error("Ce lien d’invitation a déjà été utilisé");
  if (Date.parse(invitation.expires_at) <= Date.now()) throw new Error("Ce lien d’invitation a expiré");
  const member = addDemoMember(invitation.portfolio_id, `invite-${token.slice(0, 8)}@demo.local`);
  const acceptedAt = new Date().toISOString();
  writeStored(INVITATION_KEY, invitations.map((item) => item.token === token ? { ...item, accepted_at: acceptedAt } : item));
  return member;
}
export function createDemoPurchaseProposal(input: Omit<DemoProposal, "id" | "proposed_by" | "status" | "created_at" | "executed_at" | "approvals">) {
  const proposal: DemoProposal = { ...input, id: crypto.randomUUID(), proposed_by: DEMO_USER_ID, status: "pending", created_at: new Date().toISOString(), executed_at: null, approvals: [] };
  writeStored(PROPOSAL_KEY, [...readDemoProposals(), proposal]);
  return approveDemoProposal(proposal.id);
}
function executeDemoProposal(proposal: DemoProposal) {
  addDemoTransaction({
    kind: "achat", portfolio_id: proposal.portfolio_id, symbol: proposal.symbol,
    description: proposal.description, quantity: proposal.quantity, price: proposal.purchase_price,
    target_price: proposal.target_price, fees: proposal.fees, amount: 0, trade_date: proposal.trade_date,
  });
  const updated: DemoProposal = { ...proposal, status: "executed", executed_at: new Date().toISOString() };
  writeStored(PROPOSAL_KEY, readDemoProposals().map((p) => p.id === proposal.id ? updated : p));
  return updated;
}
export function approveDemoProposal(proposalId: string, memberId = DEMO_USER_ID) {
  const proposal = readDemoProposals().find((p) => p.id === proposalId);
  if (!proposal) throw new Error("Proposition introuvable");
  if (proposal.status === "executed") return proposal;
  const members = readDemoMembers().filter((m) => m.portfolio_id === proposal.portfolio_id);
  if (!members.some((m) => m.user_id === memberId)) throw new Error("Ce membre ne gère pas ce portefeuille");
  const updated = { ...proposal, approvals: [...new Set([...proposal.approvals, memberId])] };
  writeStored(PROPOSAL_KEY, readDemoProposals().map((p) => p.id === proposalId ? updated : p));
  if (members.every((m) => updated.approvals.includes(m.user_id))) return executeDemoProposal(updated);
  return updated;
}
