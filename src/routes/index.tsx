import { createFileRoute, Link } from "@tanstack/react-router";
import { TrendingUp, ShieldCheck, PieChart, Coins, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kora Bourse — Suivi de portefeuille BRVM" },
      { name: "description", content: "Mesure la vraie rentabilité de tes actions BRVM, en FCFA, séparée de ta trésorerie." },
      { property: "og:title", content: "Kora Bourse — Suivi de portefeuille BRVM" },
      { property: "og:description", content: "Rentabilité réelle, dividendes et répartition sectorielle de ton portefeuille BRVM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const tickers: [string, number, number][] = [
  ["ABJC", 3220, -2.3], ["BICC", 32800, 3.5], ["BOAB", 9400, -1.1], ["ECOC", 15500, -0.7],
  ["NSBC", 17005, -0.6], ["ONTBF", 2900, 0], ["ORAC", 19500, -2.5], ["PALC", 7645, 0],
  ["SGBC", 38850, -0.1], ["SHEC", 2170, 6.9], ["SIBC", 8890, 1], ["SLBC", 42950, 0],
  ["SNTS", 4110, -2], ["SOGC", 7850, -0.4], ["STBC", 21450, 0.9], ["TTLC", 3100, 0.2], ["UNLC", 46500, -1.1],
];
const fmt = (n: number) => n.toLocaleString("fr-FR");

const features = [
  { icon: TrendingUp, t: "Rendement réel", d: "Plus-values, dividendes et frais : un seul chiffre honnête, hors versements." },
  { icon: Coins, t: "Dividendes suivis", d: "Chaque coupon encaissé est enregistré et intégré à ta performance." },
  { icon: PieChart, t: "Répartition claire", d: "Vois d'un coup d'œil ton exposition par secteur et par pays de l'UEMOA." },
  { icon: ShieldCheck, t: "Aucun accès bancaire", d: "Tu saisis tes opérations. Nous ne touchons jamais à ton compte-titres." },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</span>
        <nav className="flex gap-3"><Link to="/marche" className="px-3 py-2 text-sm">Marché</Link><Link to="/auth" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Connexion</Link></nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 text-center">
        <h1 className="font-display text-5xl font-bold leading-tight md:text-7xl">
          Ton solde ment.<br /><em className="text-primary">Ta rentabilité</em>, non.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          Les applis de courtage mélangent cash et actions. Kora Bourse isole tes titres BRVM et calcule ce qu'ils te rapportent vraiment.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/auth" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Calculer ma rentabilité <ArrowRight size={18} /></Link>
          <Button asChild variant="outline" className="h-auto rounded-full px-6 py-3"><Link to="/demo/dashboard">Voir la démo</Link></Button>
        </div>
        <div className="mx-auto mt-14 grid max-w-4xl gap-4 rounded-3xl border border-border bg-card p-6 text-left shadow-xl md:grid-cols-3">
          {[["Valeur du portefeuille", "4 812 500 FCFA", ""], ["Gain total", "+612 340 FCFA", "text-gain"], ["Rendement annualisé", "+11,8 %", "text-gain"]].map(([l, v, c]) => (
            <div key={l} className="rounded-2xl bg-muted p-5">
              <p className="text-sm text-muted-foreground">{l}</p>
              <p className={`mt-2 font-display text-2xl font-bold ${c}`}>{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Cours BRVM officiels · Calcul en FCFA · 48 sociétés cotées</p>
      </section>

      <div className="overflow-hidden border-y border-border bg-card py-3">
        <div className="flex w-max animate-marquee gap-8">
          {[...tickers, ...tickers].map(([s, p, c], i) => (
            <span key={i} className="whitespace-nowrap text-sm">
              <b>{s}</b> {fmt(p)}{" "}
              <span className={c > 0 ? "text-gain" : c < 0 ? "text-destructive" : "text-muted-foreground"}>
                {c > 0 ? "+" : ""}{c.toLocaleString("fr-FR")} %
              </span>
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-4xl font-bold">Un solde qui monte n'est pas un gain.</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">Tu verses 300 000 FCFA, le chiffre affiché grimpe. Pourtant, tes titres ont peut-être reculé cette semaine. Sans séparation, impossible de le savoir.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-border p-8"><p className="text-sm text-muted-foreground">Ce que t'affiche ton appli</p><p className="mt-2 font-display text-4xl font-bold">+300 000 FCFA</p><p className="mt-2 text-sm text-muted-foreground">Juste ton versement du mois.</p></div>
          <div className="rounded-3xl bg-foreground p-8 text-background"><p className="text-sm opacity-70">Ta performance réelle</p><p className="mt-2 font-display text-4xl font-bold text-destructive">−2,4 %</p><p className="mt-2 text-sm opacity-70">Tes actions ont baissé.</p></div>
        </div>
      </section>

      <section className="bg-muted py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-4xl font-bold">Ce qui compte, rien d'autre.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: I, t, d }) => (
              <div key={t} className="rounded-3xl bg-card p-6">
                <I className="text-primary" /><h3 className="mt-4 font-semibold">{t}</h3><p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="etapes" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="font-display text-4xl font-bold">Trois étapes, cinq minutes.</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {["Crée ton compte gratuitement.", "Ajoute tes achats, ventes et dividendes.", "Découvre ta vraie rentabilité, mise à jour avec les cours."].map((s, i) => (
            <li key={s} className="rounded-3xl border border-border p-6"><span className="font-display text-5xl font-bold text-primary">0{i + 1}</span><p className="mt-4">{s}</p></li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-3xl bg-primary p-12 text-center text-primary-foreground">
          <h2 className="font-display text-4xl font-bold">Arrête de deviner.</h2>
          <p className="mt-3 opacity-90">Gratuit pour commencer, sans carte bancaire.</p>
          <Link to="/auth" className="mt-6 inline-block rounded-full bg-background px-6 py-3 font-semibold text-foreground">Créer mon compte</Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">© 2026 Kora Bourse · Outil de suivi, pas un conseil en investissement.</footer>
    </div>
  );
}
