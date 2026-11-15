import { createFileRoute } from "@tanstack/react-router";
import { Transactions } from "@/routes/_authenticated/transactions";
import { demoTxQuery } from "@/hooks/use-transactions";

export const Route = createFileRoute("/demo/transactions")({
  head: () => ({ meta: [
    { title: "Démo des transactions — Kora Bourse" },
    { name: "description", content: "Teste des opérations BRVM fictives sans compte." },
    { property: "og:title", content: "Démo des transactions — Kora Bourse" },
    { property: "og:description", content: "Ajoute et supprime des opérations dans la démonstration." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoTxQuery),
  component: Transactions,
});