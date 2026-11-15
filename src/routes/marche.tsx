import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppNav } from "@/components/AppNav";
import { STOCKS, fcfa, pct } from "@/lib/market";

export const Route = createFileRoute("/marche")({
  head: () => ({ meta: [
    { title: "Cours du marché BRVM — Kora Bourse" },
    { name: "description", content: "Cours et variations des sociétés cotées à la BRVM." },
    { property: "og:title", content: "Cours du marché BRVM — Kora Bourse" },
    { property: "og:description", content: "Toutes les valeurs de la BRVM, par secteur." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Market,
});

function Market() {
  const [q, setQ] = useState("");
  const list = STOCKS.filter((s) => (s.symbol + s.name + s.sector).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-screen bg-background"><AppNav />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="font-display text-4xl font-bold">Cours du marché</h1>
        <p className="mt-2 text-sm text-muted-foreground">Données de démonstration, non mises à jour en temps réel.</p>
        <input placeholder="Rechercher un titre…" value={q} onChange={(e) => setQ(e.target.value)} className="mt-6 w-full max-w-sm rounded-xl border border-input bg-card px-4 py-2.5" />
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-muted-foreground"><tr>{["Symbole","Société","Secteur","Cours","Variation"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>{list.map((s) => (
              <tr key={s.symbol} className="border-t border-border">
                <td className="px-4 py-3 font-semibold">{s.symbol}</td><td className="px-4 py-3">{s.name}</td><td className="px-4 py-3 text-muted-foreground">{s.sector}</td>
                <td className="px-4 py-3">{fcfa(s.price)}</td>
                <td className={`px-4 py-3 ${s.change > 0 ? "text-gain" : s.change < 0 ? "text-destructive" : "text-muted-foreground"}`}>{pct(s.change)}</td>
              </tr>))}</tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
