import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/hooks/demo-context";
import { demoMembersQuery, demoPortfoliosQuery, membersQuery, portfoliosQuery, useCurrentUserId, usePortfolios } from "@/hooks/use-portfolios";
import { createDemoInvitation, createDemoPortfolio } from "@/lib/demo";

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
  const [invitationLink, setInvitationLink] = useState<string | null>(null);
  const [creatingInvitation, setCreatingInvitation] = useState(false);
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
  async function generateInvitation() {
    if (!selectedPortfolioId) return;
    setError(null); setMessage(null); setCreatingInvitation(true);
    try {
      let token: string;
      if (demo) token = createDemoInvitation(selectedPortfolioId).token;
      else {
        const { data, error: rpcError } = await supabase.rpc("create_portfolio_invitation", { _portfolio_id: selectedPortfolioId });
        if (rpcError) throw rpcError;
        token = data.token;
      }
      const path = demo ? "/demo/invitation" : "/invitation";
      setInvitationLink(`${window.location.origin}${path}?token=${encodeURIComponent(token)}`);
      setMessage("Lien créé. Partage-le avec la personne qui doit gérer ce portefeuille.");
    } catch (e) { setError(e instanceof Error ? e.message : "Le lien n’a pas pu être créé."); }
    finally { setCreatingInvitation(false); }
  }
  async function copyInvitation() {
    if (!invitationLink) return;
    setError(null);
    try {
      await navigator.clipboard.writeText(invitationLink);
      setMessage("Lien copié. Il est valable 7 jours et utilisable une seule fois.");
    } catch { setError("La copie automatique a échoué. Sélectionne le lien pour le copier."); }
  }
  function choosePortfolio(id: string) {
    selectPortfolio(id); setInvitationLink(null); setMessage(null); setError(null);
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
        {portfolios.map((p) => <button key={p.id} onClick={() => choosePortfolio(p.id)} className={`rounded-2xl border bg-card p-5 text-left ${p.id === selectedPortfolioId ? "border-primary" : "border-border"}`}>
          <span className="font-display text-xl font-semibold">{p.name}</span>
          <span className="mt-2 block text-sm text-muted-foreground">{allMembers.filter((m) => m.portfolio_id === p.id).length} gestionnaire(s){p.id === selectedPortfolioId ? " · Actif" : ""}</span>
        </button>)}
      </div>
      {selectedPortfolio && <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl font-bold">Gestionnaires · {selectedPortfolio.name}</h2>
        <ul className="mt-5 space-y-3">{members.map((m) => <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted px-4 py-3 text-sm">
          <span>{m.email}{m.user_id === currentUserId ? " (toi)" : ""}</span><span className="text-muted-foreground">{m.role === "owner" ? "Créateur" : "Gestionnaire"}</span>
        </li>)}</ul>
        {isOwner ? <div className="mt-6 space-y-4">
          <Button type="button" onClick={generateInvitation} disabled={creatingInvitation}>{creatingInvitation ? "Création du lien…" : "Générer un lien d’invitation"}</Button>
          {invitationLink && <div className="flex flex-col gap-3 sm:flex-row">
            <input readOnly value={invitationLink} onFocus={(e) => e.currentTarget.select()} aria-label="Lien d’invitation" className={`${field} flex-1`} />
            <Button type="button" variant="outline" onClick={copyInvitation}>Copier le lien</Button>
          </div>}
        </div> : <p className="mt-5 text-sm text-muted-foreground">Seul le créateur du portefeuille peut générer un lien d’invitation.</p>}
        <p className="mt-3 text-xs text-muted-foreground">Le lien est valable 7 jours et utilisable une seule fois. Chaque nouveau membre devra aussi valider les propositions en attente.</p>
      </section>}
    </div>
  );
}
