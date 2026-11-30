import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/portefeuille", label: "Portefeuille" },
  { to: "/transactions", label: "Transactions" },
  { to: "/propositions", label: "Propositions" },
  { to: "/portefeuilles", label: "Portefeuilles" },
  { to: "/marche", label: "Marché" },
] as const;

export function AppNav() {
  const [signedIn, setSignedIn] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-4">
        <Link to="/" className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</Link>
        <nav className="flex flex-1 flex-wrap gap-1 text-sm">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="rounded-full px-3 py-1.5 text-muted-foreground hover:bg-muted" activeProps={{ className: "rounded-full px-3 py-1.5 bg-muted font-semibold text-foreground" }}>{l.label}</Link>
          ))}
        </nav>
        {signedIn ? (
          <button onClick={signOut} className="rounded-full border border-border px-4 py-1.5 text-sm">Déconnexion</button>
        ) : (
          <div className="flex gap-2"><Button variant="outline" asChild><Link to="/demo/dashboard">Démo</Link></Button><Link to="/auth" className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">Connexion</Link></div>
        )}
      </div>
    </header>
  );
}
