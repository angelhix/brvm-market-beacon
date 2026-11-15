import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/routes/_authenticated/dashboard";
import { demoTxQuery } from "@/hooks/use-transactions";

export const Route = createFileRoute("/demo/dashboard")({
  head: () => ({ meta: [
    { title: "Démo du tableau de bord — Kora Bourse" },
    { name: "description", content: "Portefeuille BRVM fictif, accessible sans inscription." },
    { property: "og:title", content: "Démo du tableau de bord — Kora Bourse" },
    { property: "og:description", content: "Découvre un portefeuille BRVM fictif sans compte." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoTxQuery),
  component: Dashboard,
});