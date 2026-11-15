import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { txQuery, useTransactions } from "@/hooks/use-transactions";
import { useDemo } from "@/hooks/demo-context";
import { demoTxQuery } from "@/hooks/use-transactions";
import { addDemoTransaction, removeDemoTransaction } from "@/lib/demo";
import { Button } from "@/components/ui/button";
import { STOCKS, fcfa } from "@/lib/market";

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
  const txs = useTransactions();
  const qc = useQueryClient();
  const [kind, setKind] = useState<Kind>("achat");
  const [f, setF] = useState({ symbol: "SNTS", quantity: "", price: "", fees: "", amount: "", trade_date: new Date().toISOString().slice(0, 10) });
  const [err, setErr] = useState<string | null>(null);
  const trade = kind === "achat" || kind === "vente";

  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr(null);
    const transaction = {
      kind, symbol: kind === "depot" || kind === "retrait" ? null : f.symbol,
      quantity: trade ? Number(f.quantity) : 0, price: trade ? Number(f.price) : 0,
      fees: Number(f.fees || 0), amount: trade ? 0 : Number(f.amount), trade_date: f.trade_date,
    };
    if (demo) {
      addDemoTransaction(transaction);
    } else {
      const { error } = await supabase.from("transactions").insert(transaction);
      if (error) { setErr("Enregistrement impossible."); return; }
    }
    setF({ ...f, quantity: "", price: "", fees: "", amount: "" });
    qc.invalidateQueries({ queryKey: demo ? demoTxQuery.queryKey : txQuery.queryKey });
  }
  async function remove(id: string) {
    if (demo) removeDemoTransaction(id);
    else await supabase.from("transactions").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: demo ? demoTxQuery.queryKey : txQuery.queryKey });
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl font-bold">Transactions</h1>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-border bg-card p-5 md:grid-cols-7">
        <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={field}>{Object.entries(KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {kind !== "depot" && kind !== "retrait" && <select value={f.symbol} onChange={(e) => setF({ ...f, symbol: e.target.value })} className={field}>{STOCKS.map((s) => <option key={s.symbol}>{s.symbol}</option>)}</select>}
        {trade ? (<>
          <input required type="number" min="1" placeholder="Quantité" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} className={field} />
          <input required type="number" min="0" placeholder="Prix unitaire" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} className={field} />
          <input type="number" min="0" placeholder="Frais" value={f.fees} onChange={(e) => setF({ ...f, fees: e.target.value })} className={field} />
        </>) : (
          <input required type="number" min="0" placeholder="Montant (FCFA)" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} className={field} />
        )}
        <input type="date" value={f.trade_date} onChange={(e) => setF({ ...f, trade_date: e.target.value })} className={field} />
        <Button type="submit">Ajouter</Button>
      </form>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr>{["Date","Type","Titre","Qté","Prix","Frais","Montant",""].map((h, i) => <th key={i} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {txs.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Aucune opération enregistrée.</td></tr>}
            {[...txs].reverse().map((t) => (
              <tr key={t.id} className="border-t border-border">
                <td className="px-4 py-3">{new Date(t.trade_date).toLocaleDateString("fr-FR")}</td>
                <td className="px-4 py-3">{KINDS[t.kind as Kind]}</td><td className="px-4 py-3 font-semibold">{t.symbol ?? "—"}</td>
                <td className="px-4 py-3">{Number(t.quantity) || "—"}</td><td className="px-4 py-3">{Number(t.price) ? fcfa(Number(t.price)) : "—"}</td>
                <td className="px-4 py-3">{fcfa(Number(t.fees))}</td>
                <td className="px-4 py-3">{fcfa(Number(t.amount) || Number(t.quantity) * Number(t.price))}</td>
                <td className="px-4 py-3"><Button variant="ghost" onClick={() => remove(t.id)} className="text-destructive">Supprimer</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
