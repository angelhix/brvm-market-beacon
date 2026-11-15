import { createFileRoute } from "@tanstack/react-router";
import { Portfolio } from "@/routes/_authenticated/portefeuille";
import { demoTxQuery } from "@/hooks/use-transactions";

export const Route = createFileRoute("/demo/portefeuille")({
  head: () => ({ meta: [
    { title: "Démo du portefeuille — Kora Bourse" },
    { name: "description", content: "Positions BRVM fictives sans inscription." },
    { property: "og:title", content: "Démo du portefeuille — Kora Bourse" },
    { property: "og:description", content: "Consulte les positions du portefeuille de démonstration." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoTxQuery),
  component: Portfolio,
});