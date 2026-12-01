import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { membersQuery, portfoliosQuery } from "@/hooks/use-portfolios";

export const Route = createFileRoute("/invitation")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => typeof search["token"] === "string" ? { token: search["token"] } : {},
  head: () => ({ meta: [
    { title: "Invitation à un portefeuille — Kora Bourse" },
    { name: "description", content: "Accepte une invitation à gérer un portefeuille BRVM partagé." },
    { property: "og:title", content: "Invitation à un portefeuille — Kora Bourse" },
    { property: "og:description", content: "Rejoins les gestionnaires d’un portefeuille partagé." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: InvitationPage,
});

function InvitationPage() {
  const { token = "" } = Route.useSearch();
  const qc = useQueryClient();
  const [state, setState] = useState<"loading" | "auth" | "ready" | "success" | "error">("loading");
  const [message, setMessage] = useState("Vérification de l’invitation…");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    async function checkSession() {
      if (!token) { if (active) { setState("error"); setMessage("Le lien ne contient aucune invitation."); } return; }
      const { data: authData } = await supabase.auth.getUser();
      if (!active) return;
      if (!authData.user) { if (active) { setState("auth"); setMessage("Connecte-toi ou crée un compte pour rejoindre ce portefeuille."); } return; }
      setState("ready"); setMessage("Rejoins ce portefeuille pour proposer et valider des achats avec ses gestionnaires.");
    }
    void checkSession();
    return () => { active = false; };
  }, [token]);
  async function accept() {
    if (!token || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.rpc("accept_portfolio_invitation", { _token: token });
      if (error) throw error;
      await Promise.all([qc.invalidateQueries({ queryKey: portfoliosQuery.queryKey }), qc.invalidateQueries({ queryKey: membersQuery.queryKey })]);
      setState("success"); setMessage("Invitation acceptée. Tu peux maintenant proposer et valider des achats avec les autres gestionnaires.");
    } catch (error) {
      setState("error"); setMessage(error instanceof Error ? error.message : "Invitation impossible.");
    } finally { setBusy(false); }
  }
  const next = `/invitation?token=${encodeURIComponent(token)}`;
  return <div className="flex min-h-screen items-center justify-center bg-background px-4"><div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-xl">
    <Link to="/" className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</Link>
    <h1 className="mt-6 font-display text-3xl font-bold">Invitation au portefeuille</h1>
    <p className="mt-4 text-muted-foreground">{message}</p>
    {state === "auth" && <Button asChild className="mt-6"><Link to="/auth" search={{ next }}>Se connecter pour accepter</Link></Button>}
    {state === "ready" && <Button onClick={accept} disabled={busy} className="mt-6">{busy ? "Acceptation…" : "Accepter l’invitation"}</Button>}
    {state === "success" && <Button asChild className="mt-6"><Link to="/dashboard">Ouvrir le portefeuille</Link></Button>}
    {state === "error" && <Button asChild variant="outline" className="mt-6"><Link to="/">Retour à l’accueil</Link></Button>}
  </div></div>;
}
