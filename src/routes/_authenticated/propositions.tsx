import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { STOCKS, fcfa } from "@/lib/market";
import { useDemo } from "@/hooks/demo-context";
import { useCurrentUserId, usePortfolioMembers, usePortfolios } from "@/hooks/use-portfolios";
import { approvalsQuery, demoApprovalsQuery, demoProposalsQuery, proposalsQuery, useApprovals, useProposals } from "@/hooks/use-proposals";
import { demoTxQuery, txQuery } from "@/hooks/use-transactions";
import { approveDemoProposal, createDemoPurchaseProposal } from "@/lib/demo";

export const Route = createFileRoute("/_authenticated/propositions")({
  head: () => ({ meta: [
    { title: "Propositions d’achat — Kora Bourse" },
    { name: "description", content: "Propose des achats BRVM et fais-les valider par tous les gestionnaires." },
    { property: "og:title", content: "Propositions d’achat — Kora Bourse" },
    { property: "og:description", content: "Validation collective des achats d’un portefeuille partagé." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Proposals,
});

const field = "rounded-xl border border-input bg-background px-3 py-2 text-sm";

type ProposalForm = { symbol: string; description: string; quantity: string; purchase_price: string; target_price: string; fees: string; trade_date: string };
const initialForm = (): ProposalForm => ({ symbol: "SNTS", description: "", quantity: "", purchase_price: "", target_price: "", fees: "", trade_date: new Date().toISOString().slice(0, 10) });

export function Proposals() {
  const { selectedPortfolioId } = usePortfolios();
  const demo = useDemo();
  if (!selectedPortfolioId) return <div className="rounded-3xl border border-dashed border-border p-10 text-center"><p className="text-muted-foreground">Crée d’abord un portefeuille pour proposer un achat.</p><Link to={demo ? "/demo/portefeuilles" : "/portefeuilles"} className="mt-4 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Créer un portefeuille</Link></div>;
  return <ProposalContent portfolioId={selectedPortfolioId} />;
}

function ProposalContent({ portfolioId }: { portfolioId: string }) {
  const demo = useDemo();
  const qc = useQueryClient();
  const currentUserId = useCurrentUserId();
  const members = usePortfolioMembers(portfolioId);
  const proposals = useProposals(portfolioId);
  const approvals = useApprovals(proposals.map((p) => p.id));
  const [f, setF] = useState<ProposalForm>(initialForm);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: demo ? demoProposalsQuery.queryKey : proposalsQuery.queryKey }),
      qc.invalidateQueries({ queryKey: demo ? demoApprovalsQuery.queryKey : approvalsQuery.queryKey }),
      qc.invalidateQueries({ queryKey: demo ? demoTxQuery.queryKey : txQuery.queryKey }),
    ]);
  }
  async function propose(e: React.FormEvent) {
    e.preventDefault(); setError(null); setMessage(null);
    const input = { portfolio_id: portfolioId, symbol: f.symbol, description: f.description.trim(), quantity: Number(f.quantity), purchase_price: Number(f.purchase_price), target_price: Number(f.target_price), fees: Number(f.fees || 0), trade_date: f.trade_date };
    try {
      let status: string;
      if (demo) status = createDemoPurchaseProposal(input).status;
      else {
        const { data, error: rpcError } = await supabase.rpc("create_purchase_proposal", { _portfolio_id: input.portfolio_id, _symbol: input.symbol, _description: input.description, _quantity: input.quantity, _purchase_price: input.purchase_price, _target_price: input.target_price, _fees: input.fees, _trade_date: input.trade_date });
        if (rpcError) throw rpcError;
        status = data.status;
      }
      setF(initialForm());
      setMessage(status === "executed" ? "Achat validé et comptabilisé immédiatement." : "Proposition envoyée. Les autres gestionnaires doivent maintenant la valider.");
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "La proposition n’a pas pu être créée."); }
  }
  async function approve(proposalId: string, memberId?: string) {
    setError(null); setMessage(null);
    try {
      let status: string;
      if (demo) status = approveDemoProposal(proposalId, memberId).status;
      else {
        const { data, error: rpcError } = await supabase.rpc("approve_purchase_proposal", { _proposal_id: proposalId });
        if (rpcError) throw rpcError;
        status = data.status;
      }
      setMessage(status === "executed" ? "Toutes les validations sont réunies : l’achat est comptabilisé." : "Ta validation est enregistrée.");
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Validation impossible."); }
  }

  return (
    <div className="space-y-8">
      <div><h1 className="font-display text-4xl font-bold">Propositions d’achat</h1><p className="mt-2 text-muted-foreground">Le proposeur valide automatiquement. L’achat est comptabilisé après l’accord de tous les gestionnaires.</p></div>
      <form onSubmit={propose} className="grid gap-3 rounded-2xl border border-border bg-card p-5 md:grid-cols-3">
        <select aria-label="Action à proposer" value={f.symbol} onChange={(e) => setF({ ...f, symbol: e.target.value })} className={field}>{STOCKS.map((s) => <option key={s.symbol}>{s.symbol}</option>)}</select>
        <input required type="number" min="1" step="any" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} placeholder="Quantité" aria-label="Quantité proposée" className={field} />
        <input required type="number" min="1" step="any" value={f.purchase_price} onChange={(e) => setF({ ...f, purchase_price: e.target.value })} placeholder="Prix d’achat" aria-label="Prix d’achat proposé" className={field} />
        <input required type="number" min="1" step="any" value={f.target_price} onChange={(e) => setF({ ...f, target_price: e.target.value })} placeholder="Prix de vente visé" aria-label="Prix de vente visé" className={field} />
        <input type="number" min="0" step="any" value={f.fees} onChange={(e) => setF({ ...f, fees: e.target.value })} placeholder="Frais" aria-label="Frais proposés" className={field} />
        <input required type="date" value={f.trade_date} onChange={(e) => setF({ ...f, trade_date: e.target.value })} aria-label="Date proposée" className={field} />
        <textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Pourquoi proposer cet achat ?" aria-label="Description de la proposition" className={`${field} min-h-24 md:col-span-3`} />
        <Button type="submit" className="md:col-span-3 md:justify-self-start">Proposer cet achat</Button>
      </form>
      {message && <p className="rounded-xl bg-muted px-4 py-3 text-sm text-gain">{message}</p>}
      {error && <p role="alert" className="rounded-xl bg-muted px-4 py-3 text-sm text-destructive">{error}</p>}
      <div className="space-y-4">
        {proposals.length === 0 && <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">Aucune proposition pour ce portefeuille.</p>}
        {proposals.map((p) => {
          const approved = approvals.filter((a) => a.proposal_id === p.id).map((a) => a.user_id);
          const proposer = members.find((m) => m.user_id === p.proposed_by)?.email ?? "Ancien membre";
          return <article key={p.id} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-2xl font-bold">{p.symbol} · {p.quantity} action(s)</h2><p className="mt-1 text-sm text-muted-foreground">Proposé par {proposer}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.status === "executed" ? "bg-muted text-gain" : "bg-muted text-foreground"}`}>{p.status === "executed" ? "Achat comptabilisé" : `${approved.length} / ${members.length} validations`}</span></div>
            {p.description && <p className="mt-4 text-sm">{p.description}</p>}
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3"><div><dt className="text-muted-foreground">Prix d’achat</dt><dd className="mt-1 font-semibold">{fcfa(Number(p.purchase_price))}</dd></div><div><dt className="text-muted-foreground">Prix de vente visé</dt><dd className="mt-1 font-semibold text-gain">{fcfa(Number(p.target_price))}</dd></div><div><dt className="text-muted-foreground">Frais</dt><dd className="mt-1 font-semibold">{fcfa(Number(p.fees))}</dd></div></dl>
            {p.status === "pending" && <div className="mt-6 border-t border-border pt-5">
              <p className="text-sm font-semibold">Validations</p>
              <div className="mt-3 flex flex-wrap gap-2">{members.map((m) => {
                const hasApproved = approved.includes(m.user_id);
                const canSimulate = demo && m.user_id !== currentUserId;
                return <div key={m.id} className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-xs"><span>{m.email} · {hasApproved ? "Validé" : "En attente"}</span>{!hasApproved && (m.user_id === currentUserId || canSimulate) && <Button type="button" size="sm" variant="outline" onClick={() => approve(p.id, m.user_id)}>{canSimulate ? "Simuler" : "Valider"}</Button>}</div>;
              })}</div>
              {demo && <p className="mt-3 text-xs text-muted-foreground">Dans la démo, « Simuler » fait valider les autres membres fictifs. Avec de vrais comptes, chacun valide lui-même.</p>}
            </div>}
          </article>;
        })}
      </div>
    </div>
  );
}
