import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { txQuery, useTransactions } from "@/hooks/use-transactions";
import { useDemo } from "@/hooks/demo-context";
import { demoTxQuery } from "@/hooks/use-transactions";
import { addDemoTransaction, createDemoPurchaseProposal, removeDemoTransaction } from "@/lib/demo";
import { Button } from "@/components/ui/button";
import { STOCKS, fcfa } from "@/lib/market";
import { usePortfolioMembers, usePortfolios } from "@/hooks/use-portfolios";
import { approvalsQuery, demoApprovalsQuery, demoProposalsQuery, proposalsQuery } from "@/hooks/use-proposals";

export const Route = createFileRoute("/_authenticated/transactions")({
  head: () => ({ meta: [{ title: "Transactions — Kora Bourse" }, { name: "description", content: "Historique de tes opérations BRVM." }, { property: "og:title", content: "Transactions — Kora Bourse" }, { property: "og:description", content: "Suivi de portefeuille BRVM avec Kora Bourse." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(txQuery),
  component: Transactions,
});

const KINDS = { achat: "Achat", vente: "Vente", dividende: "Dividende", depot: "Dépôt", retrait: "Retrait" } as const;
type Kind = keyof typeof KINDS;
const field = "rounded-xl border border-input bg-background px-3 py-2 text-sm";

export function Transactions() {
  const demo = useDemo();
  const { selectedPortfolioId } = usePortfolios();
  if (!selectedPortfolioId) return <div className="rounded-3xl border border-dashed border-border p-10 text-center"><p className="text-muted-foreground">Crée d’abord un portefeuille pour enregistrer une opération.</p><Link to={demo ? "/demo/portefeuilles" : "/portefeuilles"} className="mt-4 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Créer un portefeuille</Link></div>;
  return <TransactionsContent portfolioId={selectedPortfolioId} />;
}

function TransactionsContent({ portfolioId }: { portfolioId: string }) {
  const demo = useDemo();
  const txs = useTransactions();
  const qc = useQueryClient();
  const members = usePortfolioMembers(portfolioId);
  const [kind, setKind] = useState<Kind>("achat");
  const [f, setF] = useState({ symbol: "SNTS", quantity: "", price: "", target_price: "", fees: "", amount: "", description: "", trade_date: new Date().toISOString().slice(0, 10) });
  const [message, setMessage] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const trade = kind === "achat" || kind === "vente";
  const sharedPurchase = kind === "achat" && members.length > 1;

  async function refresh() {
    await qc.invalidateQueries({ queryKey: demo ? demoTxQuery.queryKey : txQuery.queryKey });
    if (sharedPurchase) await Promise.all([
      qc.invalidateQueries({ queryKey: demo ? demoProposalsQuery.queryKey : proposalsQuery.queryKey }),
      qc.invalidateQueries({ queryKey: demo ? demoApprovalsQuery.queryKey : approvalsQuery.queryKey }),
    ]);
  }
  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setMessage(null);
    const transaction = {
      kind, symbol: kind === "depot" || kind === "retrait" ? null : f.symbol,
      quantity: trade ? Number(f.quantity) : 0, price: trade ? Number(f.price) : 0,
      target_price: kind === "achat" ? Number(f.target_price) : 0,
      fees: Number(f.fees || 0), amount: trade ? 0 : Number(f.amount), trade_date: f.trade_date,
      description: f.description.trim(), portfolio_id: portfolioId,
    };
    try {
      if (sharedPurchase) {
        const input = { portfolio_id: portfolioId, symbol: f.symbol, description: transaction.description, quantity: transaction.quantity, purchase_price: transaction.price, target_price: transaction.target_price, fees: transaction.fees, trade_date: f.trade_date };
        if (demo) createDemoPurchaseProposal(input);
        else {
          const { error } = await supabase.rpc("create_purchase_proposal", { _portfolio_id: portfolioId, _symbol: f.symbol, _description: transaction.description, _quantity: transaction.quantity, _purchase_price: transaction.price, _target_price: transaction.target_price, _fees: transaction.fees, _trade_date: f.trade_date });
          if (error) throw error;
        }
        setMessage("Achat proposé. Il sera comptabilisé après validation de tous les gestionnaires.");
      } else if (demo) {
        addDemoTransaction(transaction);
        setMessage("Opération ajoutée.");
      } else {
        const { error } = await supabase.from("transactions").insert(transaction);
        if (error) throw error;
        setMessage("Opération ajoutée.");
      }
      setF({ ...f, quantity: "", price: "", target_price: "", fees: "", amount: "", description: "" });
      await refresh();
    } catch (e) { setErr(e instanceof Error ? e.message : "Enregistrement impossible."); }
  }
  async function remove(id: string) {
    if (demo) removeDemoTransaction(id);
    else await supabase.from("transactions").delete().eq("id", id);
    await qc.invalidateQueries({ queryKey: demo ? demoTxQuery.queryKey : txQuery.queryKey });
  }

  return (
    <div className="space-y-8">
      <div><h1 className="font-display text-4xl font-bold">Transactions</h1><p className="mt-2 text-muted-foreground">Documente chaque décision et fixe ton objectif de vente pour les achats.</p></div>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-border bg-card p-5 md:grid-cols-4">
        <select aria-label="Type d’opération" value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={field}>{Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {kind !== "depot" && kind !== "retrait" && <select aria-label="Titre" value={f.symbol} onChange={(e) => setF({ ...f, symbol: e.target.value })} className={field}>{STOCKS.map((s) => <option key={s.symbol}>{s.symbol}</option>)}</select>}
        {trade ? (<>
          <input required type="number" min="1" step="any" placeholder="Quantité" aria-label="Quantité" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} className={field} />
          <input required type="number" min="1" step="any" placeholder="Prix unitaire" aria-label="Prix unitaire" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} className={field} />
          {kind === "achat" && <input required type="number" min="1" step="any" placeholder="Prix de vente visé" aria-label="Prix de vente visé" value={f.target_price} onChange={(e) => setF({ ...f, target_price: e.target.value })} className={field} />}
          <input type="number" min="0" step="any" placeholder="Frais" aria-label="Frais" value={f.fees} onChange={(e) => setF({ ...f, fees: e.target.value })} className={field} />
        </>) : (
          <input required type="number" min="0" step="any" placeholder="Montant (FCFA)" aria-label="Montant" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} className={field} />
        )}
        <input required type="date" aria-label="Date de l’opération" value={f.trade_date} onChange={(e) => setF({ ...f, trade_date: e.target.value })} className={field} />
        <textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Description ou raison de l’opération" aria-label="Description de l’opération" className={`${field} min-h-24 md:col-span-4`} />
        {sharedPurchase && <p className="text-sm text-muted-foreground md:col-span-3">Ce portefeuille a plusieurs gestionnaires : cet achat deviendra une proposition à faire valider.</p>}
        <Button type="submit" className="md:col-start-4">{sharedPurchase ? "Proposer l’achat" : "Ajouter"}</Button>
      </form>
      {message && <p className="rounded-xl bg-muted px-4 py-3 text-sm text-gain">{message}</p>}
      {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr>{["Date","Type","Titre","Description","Qté","Prix","Objectif","Frais","Montant",""].map((h, i) => <th key={i} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {txs.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">Aucune opération enregistrée dans ce portefeuille.</td></tr>}
            {[...txs].reverse().map((t) => (
              <tr key={t.id} className="border-t border-border align-top">
                <td className="px-4 py-3 whitespace-nowrap">{new Date(t.trade_date).toLocaleDateString("fr-FR")}</td>
                <td className="px-4 py-3">{KINDS[t.kind as Kind]}</td><td className="px-4 py-3 font-semibold">{t.symbol ?? "—"}</td>
                <td className="min-w-48 px-4 py-3 text-muted-foreground">{t.description || "—"}</td>
                <td className="px-4 py-3">{Number(t.quantity) || "—"}</td><td className="px-4 py-3 whitespace-nowrap">{Number(t.price) ? fcfa(Number(t.price)) : "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap">{Number(t.target_price) ? fcfa(Number(t.target_price)) : "—"}</td>
                <td className="px-4 py-3">{fcfa(Number(t.fees))}</td>
                <td className="px-4 py-3 whitespace-nowrap">{fcfa(Number(t.amount) || Number(t.quantity) * Number(t.price))}</td>
                <td className="px-4 py-3"><Button variant="ghost" onClick={() => remove(t.id)} className="text-destructive">Supprimer</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
