import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { DemoContext } from "@/hooks/demo-context";
import { Button } from "@/components/ui/button";
import { PortfolioProvider } from "@/hooks/use-portfolios";
import { PortfolioSwitcher } from "@/components/PortfolioSwitcher";

export const Route = createFileRoute("/demo")({
  ssr: false,
  component: DemoLayout,
});

function DemoLayout() {
  return <DemoContext.Provider value={true}>
    <PortfolioProvider>
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-4">
          <Link to="/" className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</Link>
          <nav className="flex flex-1 flex-wrap gap-1">
            <Button variant="ghost" asChild><Link to="/demo/dashboard">Tableau de bord</Link></Button>
            <Button variant="ghost" asChild><Link to="/demo/portefeuille">Portefeuille</Link></Button>
            <Button variant="ghost" asChild><Link to="/demo/transactions">Transactions</Link></Button>
            <Button variant="ghost" asChild><Link to="/demo/propositions">Propositions</Link></Button>
            <Button variant="ghost" asChild><Link to="/demo/portefeuilles">Portefeuilles</Link></Button>
            <Button variant="ghost" asChild><Link to="/marche">Marché</Link></Button>
          </nav>
          <Button variant="outline" asChild><Link to="/auth">Quitter la démo</Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <p className="mb-6 border-l-2 border-primary pl-3 text-sm text-muted-foreground">Démo · Données fictives · Sans compte</p>
        <div className="mb-8"><PortfolioSwitcher /></div>
        <Outlet />
      </main>
    </div>
    </PortfolioProvider>
  </DemoContext.Provider>;
}