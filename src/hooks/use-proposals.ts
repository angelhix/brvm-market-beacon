import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useDemo } from "./demo-context";
import { readDemoProposals, type DemoProposal } from "@/lib/demo";

export type PurchaseProposal = Tables<"purchase_proposals">;
export type ProposalApproval = Tables<"proposal_approvals">;

export const proposalsQuery = queryOptions({
  queryKey: ["purchase-proposals"],
  queryFn: async (): Promise<PurchaseProposal[]> => {
    const { data, error } = await supabase.from("purchase_proposals").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});
export const demoProposalsQuery = queryOptions({
  queryKey: ["demo-purchase-proposals"],
  queryFn: async (): Promise<PurchaseProposal[]> => readDemoProposals(),
});
export const approvalsQuery = queryOptions({
  queryKey: ["proposal-approvals"],
  queryFn: async (): Promise<ProposalApproval[]> => {
    const { data, error } = await supabase.from("proposal_approvals").select("*");
    if (error) throw error;
    return data;
  },
});
export const demoApprovalsQuery = queryOptions({
  queryKey: ["demo-proposal-approvals"],
  queryFn: async () => readDemoProposals().flatMap((p) => p.approvals.map((user_id) => ({ proposal_id: p.id, user_id, created_at: p.created_at }))),
});

export function useProposals(portfolioId: string) {
  const demo = useDemo();
  return useSuspenseQuery(demo ? demoProposalsQuery : proposalsQuery).data.filter((p) => p.portfolio_id === portfolioId);
}
export function useApprovals(proposalIds: string[]) {
  const demo = useDemo();
  return useSuspenseQuery(demo ? demoApprovalsQuery : approvalsQuery).data.filter((a) => proposalIds.includes(a.proposal_id));
}
