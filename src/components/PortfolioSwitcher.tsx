import { Link } from "@tanstack/react-router";
import { useDemo } from "@/hooks/demo-context";
import { usePortfolios } from "@/hooks/use-portfolios";

export function PortfolioSwitcher() {
  const { portfolios, selectedPortfolioId, selectPortfolio } = usePortfolios();
  const demo = useDemo();
  const managePath = demo ? "/demo/portefeuilles" : "/portefeuilles";
  if (portfolios.length === 0) {
    return <Link to={managePath} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Créer un portefeuille</Link>;
  }
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <span>Portefeuille actif</span>
      <select aria-label="Portefeuille actif" value={selectedPortfolioId ?? ""} onChange={(e) => selectPortfolio(e.target.value)} className="rounded-xl border border-input bg-card px-3 py-2 font-semibold text-foreground">
        {portfolios.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </label>
  );
}
