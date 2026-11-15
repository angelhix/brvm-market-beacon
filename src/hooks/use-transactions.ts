import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export const txQuery = queryOptions({
  queryKey: ["transactions"],
  queryFn: async () => {
    const { data, error } = await supabase.from("transactions").select("*").order("trade_date", { ascending: true });
    if (error) throw error;
    return data;
  },
});
export const useTransactions = () => useSuspenseQuery(txQuery).data;
