import { createFileRoute } from "@tanstack/react-router";
import { Proposals } from "@/routes/_authenticated/propositions";

export const Route = createFileRoute("/demo/propositions")({
  head: () => ({ meta: [
    { title: "Démo des propositions d’achat — Kora Bourse" },
    { name: "description", content: "Teste les propositions et validations collectives avec des membres fictifs." },
    { property: "og:title", content: "Démo des propositions d’achat — Kora Bourse" },
    { property: "og:description", content: "Valide des achats fictifs sans inscription." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Proposals,
});
