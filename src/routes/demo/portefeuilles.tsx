import { createFileRoute } from "@tanstack/react-router";
import { Portfolios } from "@/routes/_authenticated/portefeuilles";

export const Route = createFileRoute("/demo/portefeuilles")({
  head: () => ({ meta: [
    { title: "Démo des portefeuilles partagés — Kora Bourse" },
    { name: "description", content: "Teste la création de portefeuilles et l’ajout de gestionnaires fictifs." },
    { property: "og:title", content: "Démo des portefeuilles partagés — Kora Bourse" },
    { property: "og:description", content: "Explore les portefeuilles partagés sans inscription." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Portfolios,
});
