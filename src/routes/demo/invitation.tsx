import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { acceptDemoInvitation } from "@/lib/demo";
import { demoMembersQuery } from "@/hooks/use-portfolios";

export const Route = createFileRoute("/demo/invitation")({
  validateSearch: (search: Record<string, unknown>) => typeof search["token"] === "string" ? { token: search["token"] } : {},
  head: () => ({ meta: [
    { title: "Démo d’invitation — Kora Bourse" },
    { name: "description", content: "Teste l’acceptation locale d’une invitation fictive." },
    { property: "og:title", content: "Démo d’invitation — Kora Bourse" },
    { property: "og:description", content: "Accepte une invitation fictive sans compte." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DemoInvitation,
});

function DemoInvitation() {
  const { token = "" } = Route.useSearch();
  const qc = useQueryClient();
  const [message, setMessage] = useState("Acceptation de l’invitation fictive…");
  const [accepted, setAccepted] = useState(false);
  const attemptedToken = useRef<string | null>(null);
  useEffect(() => {
    if (attemptedToken.current === token) return;
    attemptedToken.current = token;
    try {
      acceptDemoInvitation(token);
      setMessage("Un gestionnaire fictif a rejoint ce portefeuille dans ce navigateur.");
      setAccepted(true);
      void qc.invalidateQueries({ queryKey: demoMembersQuery.queryKey });
    } catch (e) { setMessage(e instanceof Error ? e.message : "Invitation impossible."); }
  }, [token, qc]);
  return <div className="rounded-3xl border border-border bg-card p-8 text-center"><h1 className="font-display text-3xl font-bold">Invitation de démonstration</h1><p className="mt-4 text-muted-foreground">{message}</p>{accepted && <Button asChild className="mt-6"><Link to="/demo/portefeuilles">Voir les gestionnaires</Link></Button>}</div>;
}
