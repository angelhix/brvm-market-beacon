import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/hooks/demo-context";
import { demoMembersQuery, demoPortfoliosQuery, membersQuery, portfoliosQuery, useCurrentUserId, usePortfolios } from "@/hooks/use-portfolios";
import { addDemoMember, createDemoPortfolio } from "@/lib/demo";

export const Route = createFileRoute("/_authenticated/portefeuilles")({
  head: () => ({ meta: [
    { title: "Portefeuilles partagés — Kora Bourse" },
    { name: "description", content: "Crée des portefeuilles BRVM et invite leurs gestionnaires." },
    { property: "og:title", content: "Portefeuilles partagés — Kora Bourse" },
    { property: "og:description", content: "Crée et gère tes portefeuilles BRVM à plusieurs." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Portfolios,
});

const field = "rounded-xl border border-input bg-background px-3 py-2 text-sm";

export function Portfolios() {
  const demo = useDemo();
  const qc = useQueryClient();
  const currentUserId = useCurrentUserId();
  const { portfolios, selectedPortfolio, selectedPortfolioId, selectPortfolio } = usePortfolios();
  const allMembers = useSuspenseQuery(demo ? demoMembersQuery : membersQuery).data;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    await qc.invalidateQueries({ queryKey: demo ? demoPortfoliosQuery.queryKey : portfoliosQuery.queryKey });
    await qc.invalidateQueries({ queryKey: demo ? demoMembersQuery.queryKey : membersQuery.queryKey });
  }
  async function create(e: React.FormEvent) {
    e.preventDefault(); setError(null); setMessage(null);
    try {
      if (demo) {
        const created = createDemoPortfolio(name);
        selectPortfolio(created.id);
      } else {
        const { data, error: rpcError } = await supabase.rpc("create_portfolio", { _name: name });
        if (rpcError) throw rpcError;
        selectPortfolio(data.id);
      }
      setName(""); setMessage("Portefeuille créé. Tu peux maintenant inviter ses gestionnaires.");
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Création impossible."); }
  }
  async function invite(e: React.FormEvent) {
    e.preventDefault(); if (!selectedPortfolioId) return;
    setError(null); setMessage(null);
    try {
      if (demo) addDemoMember(selectedPortfolioId, email);
      else {
        const { error: rpcError } = await supabase.rpc("add_portfolio_member", { _portfolio_id: selectedPortfolioId, _email: email });
        if (rpcError) throw rpcError;
      }
      setEmail(""); setMessage("Gestionnaire ajouté. Il pourra proposer et valider des achats.");
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Ajout impossible."); }
  }

  const members = allMembers.filter((m) => m.portfolio_id === selectedPortfolioId);
  const isOwner = selectedPortfolio?.created_by === currentUserId;
  return (
    <div className="space-y-8">
      <div><h1 className="font-display text-4xl font-bold">Portefeuilles</h1><p className="mt-2 text-muted-foreground">Sépare tes investissements et choisis qui peut les gérer avec toi.</p></div>
      <form onSubmit={create} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row">
        <input required minLength={1} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du nouveau portefeuille" aria-label="Nom du nouveau portefeuille" className={`${field} flex-1`} />
        <Button type="submit">Créer le portefeuille</Button>
      </form>
      {message && <p className="rounded-xl bg-muted px-4 py-3 text-sm text-gain">{message}</p>}
      {error && <p role="alert" className="rounded-xl bg-muted px-4 py-3 text-sm text-destructive">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {portfolios.map((p) => <button key={p.id} onClick={() => selectPortfolio(p.id)} className={`rounded-2xl border bg-card p-5 text-left ${p.id === selectedPortfolioId ? "border-primary" : "border-border"}`}>
          <span className="font-display text-xl font-semibold">{p.name}</span>
          <span className="mt-2 block text-sm text-muted-foreground">{allMembers.filter((m) => m.portfolio_id === p.id).length} gestionnaire(s){p.id === selectedPortfolioId ? " · Actif" : ""}</span>
        </button>)}
      </div>
      {selectedPortfolio && <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-bold">Gestionnaires · {selectedPortfolio.name}</h2>
        <ul className="mt-5 space-y-3">{members.map((m) => <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted px-4 py-3 text-sm">
          <span>{m.email}{m.user_id === currentUserId ? " (toi)" : ""}</span><span className="text-muted-foreground">{m.role === "owner" ? "Créateur" : "Gestionnaire"}</span>
        </li>)}</ul>
        {isOwner ? <form onSubmit={invite} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="gestionnaire@exemple.com" aria-label="E-mail du gestionnaire" className={`${field} flex-1`} />
          <Button type="submit">Ajouter le gestionnaire</Button>
        </form> : <p className="mt-5 text-sm text-muted-foreground">Seul le créateur du portefeuille peut ajouter des gestionnaires.</p>}
        <p className="mt-3 text-xs text-muted-foreground">La personne doit déjà avoir un compte avec cette adresse e-mail. Chaque nouveau membre devra aussi valider les propositions en attente.</p>
      </section>}
    </div>
  );
}
