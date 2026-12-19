"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchDelegations } from "@/lib/delegationApi";
import { queryKeys } from "@/lib/queries";
import type { Delegation } from "@/types/topic";

export function useDelegationsQuery(
  filter?: { delegator?: string; delegatee?: string; topicId?: string },
  initialData?: Delegation[],
) {
  return useQuery({
    queryKey: queryKeys.delegations(filter),
    queryFn: () => fetchDelegations(filter),
    initialData,
  });
}
