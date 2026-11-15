import { createFileRoute } from "@tanstack/react-router";
import { txQuery, useTransactions } from "@/hooks/use-transactions";
import { computePortfolio } from "@/lib/portfolio";
import { fcfa, pct, priceOf } from "@/lib/market";

export const Route = createFileRoute("/_authenticated/portefeuille")({
  head: () => ({ meta: [{ title: "Portefeuille — Kora Bourse" }, { name: "description", content: "Tes positions BRVM et leur performance." }, { property: "og:title", content: "Portefeuille — Kora Bourse" }, { property: "og:description", content: "Suivi de portefeuille BRVM avec Kora Bourse." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(txQuery),
  component: Portfolio,
});

export function Portfolio() {
  const p = computePortfolio(useTransactions());
  return (
    <div>
      <h1 className="font-display text-4xl font-bold">Portefeuille</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr>{["Titre","Quantité","PRU","Cours","Valeur","Plus-value"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {p.positions.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Aucune position ouverte.</td></tr>}
            {p.positions.map((x) => (
              <tr key={x.symbol} className="border-t border-border">
                <td className="px-4 py-3 font-semibold">{x.symbol}</td><td className="px-4 py-3">{x.qty}</td>
                <td className="px-4 py-3">{fcfa(x.cost / x.qty)}</td><td className="px-4 py-3">{fcfa(priceOf(x.symbol))}</td>
                <td className="px-4 py-3">{fcfa(x.value)}</td>
                <td className={`px-4 py-3 ${x.gain >= 0 ? "text-gain" : "text-destructive"}`}>{fcfa(x.gain)} ({pct((x.gain / x.cost) * 100)})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
