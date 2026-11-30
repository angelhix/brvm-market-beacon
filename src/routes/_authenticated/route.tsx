import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AppNav } from "@/components/AppNav";
import { PortfolioProvider } from "@/hooks/use-portfolios";
import { PortfolioSwitcher } from "@/components/PortfolioSwitcher";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  component: () => (
    <PortfolioProvider>
      <div className="min-h-screen bg-background"><AppNav /><main className="mx-auto max-w-6xl px-6 py-8"><div className="mb-8"><PortfolioSwitcher /></div><Outlet /></main></div>
    </PortfolioProvider>
  ),
});
