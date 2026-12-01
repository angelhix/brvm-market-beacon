import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) =>
    typeof search["next"] === "string" && search["next"].startsWith("/") && !search["next"].startsWith("//")
      ? { next: search["next"] }
      : {},
  head: () => ({ meta: [
    { title: "Connexion — Kora Bourse" },
    { name: "description", content: "Connecte-toi ou crée ton compte Kora Bourse." },
    { property: "og:title", content: "Connexion — Kora Bourse" },
    { property: "og:description", content: "Accède à ton suivi de portefeuille BRVM." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const { next = "/dashboard" } = Route.useSearch();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (next === "/dashboard") return;
    supabase.auth.getSession().then(({ data }) => { if (data.session) window.location.assign(next); });
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") window.location.assign(next);
    });
    return () => data.subscription.unsubscribe();
  }, [next]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg("Email ou mot de passe incorrect.");
      else if (next === "/dashboard") navigate({ to: "/dashboard" });
      else window.location.assign(next);
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + next } });
      setMsg(error ? error.message : "Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse.");
    }
    setBusy(false);
  }
  async function google() {
    const returnPath = next === "/dashboard" ? "/auth" : `/auth?next=${encodeURIComponent(next)}`;
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + returnPath });
    if (r.error) { setMsg("Connexion Google impossible."); return; }
    if (r.redirected) return;
    if (next === "/dashboard") navigate({ to: "/dashboard" });
    else window.location.assign(next);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-xl">
        <Link to="/" className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</Link>
        <h1 className="mt-6 font-display text-3xl font-bold">{mode === "in" ? "Bon retour" : "Crée ton compte"}</h1>
        {next !== "/dashboard" && <p className="mt-3 text-sm text-muted-foreground">Connecte-toi pour accepter l’invitation et rejoindre le portefeuille.</p>}
        <Button asChild className="mt-6 w-full"><Link to="/demo/dashboard">Voir la démo sans inscription</Link></Button>
        <button onClick={google} className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-[#FFFFFF] px-3 py-2.5 text-sm font-medium text-[#1F1F1F]">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          Continuer avec Google
        </button>
        <div className="my-5 text-center text-xs text-muted-foreground">ou par email</div>
        <form onSubmit={submit} className="space-y-3">
          <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5" />
          <input required minLength={6} type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5" />
          <button disabled={busy} className="w-full rounded-full bg-primary py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{mode === "in" ? "Se connecter" : "S'inscrire"}</button>
        </form>
        {msg && <p className="mt-4 text-sm text-muted-foreground">{msg}</p>}
        <button onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(null); }} className="mt-5 text-sm text-primary">
          {mode === "in" ? "Pas encore de compte ? Inscris-toi" : "Déjà inscrit ? Connecte-toi"}
        </button>
      </div>
    </div>
  );
}
