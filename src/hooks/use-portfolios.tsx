import { createContext, useContext, useState, type ReactNode } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useDemo } from "./demo-context";
import { DEMO_USER_ID, readDemoMembers, readDemoPortfolios, type DemoMember, type DemoPortfolio } from "@/lib/demo";

export type Portfolio = Tables<"portfolios">;
export type PortfolioMember = Tables<"portfolio_members">;

export const portfoliosQuery = queryOptions({
  queryKey: ["portfolios"],
  queryFn: async (): Promise<Portfolio[]> => {
    const { data, error } = await supabase.from("portfolios").select("*").order("created_at");
    if (error) throw error;
    return data;
  },
});
export const demoPortfoliosQuery = queryOptions({
  queryKey: ["demo-portfolios"],
  queryFn: async (): Promise<DemoPortfolio[]> => readDemoPortfolios(),
});
export const membersQuery = queryOptions({
  queryKey: ["portfolio-members"],
  queryFn: async (): Promise<PortfolioMember[]> => {
    const { data, error } = await supabase.from("portfolio_members").select("*").order("created_at");
    if (error) throw error;
    return data;
  },
});
export const demoMembersQuery = queryOptions({
  queryKey: ["demo-portfolio-members"],
  queryFn: async (): Promise<DemoMember[]> => readDemoMembers(),
});
export const currentUserQuery = queryOptions({
  queryKey: ["current-user-id"],
  queryFn: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user?.id ?? null;
  },
});
export const demoCurrentUserQuery = queryOptions({
  queryKey: ["demo-current-user-id"],
  queryFn: async () => DEMO_USER_ID,
});

type PortfolioContextValue = {
  portfolios: Portfolio[];
  selectedPortfolio: Portfolio | null;
  selectedPortfolioId: string | null;
  selectPortfolio: (id: string) => void;
};
const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const demo = useDemo();
  const portfolios = useSuspenseQuery(demo ? demoPortfoliosQuery : portfoliosQuery).data;
  const [chosenId, setChosenId] = useState<string | null>(null);
  const selectedPortfolio = portfolios.find((p) => p.id === chosenId) ?? portfolios[0] ?? null;
  return (
    <PortfolioContext.Provider value={{ portfolios, selectedPortfolio, selectedPortfolioId: selectedPortfolio?.id ?? null, selectPortfolio: setChosenId }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolios() {
  const value = useContext(PortfolioContext);
  if (!value) throw new Error("PortfolioProvider manquant");
  return value;
}

export function usePortfolioMembers(portfolioId: string) {
  const demo = useDemo();
  return useSuspenseQuery(demo ? demoMembersQuery : membersQuery).data.filter((m) => m.portfolio_id === portfolioId);
}

export function useCurrentUserId() {
  const demo = useDemo();
  return useSuspenseQuery(demo ? demoCurrentUserQuery : currentUserQuery).data;
}
