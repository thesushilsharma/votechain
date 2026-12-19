import type { Delegation } from "@/types/topic";

export async function fetchDelegations(filter?: {
  delegator?: string;
  delegatee?: string;
  topicId?: string;
}): Promise<Delegation[]> {
  const params = new URLSearchParams();
  if (filter?.delegator) params.set("delegator", filter.delegator);
  if (filter?.delegatee) params.set("delegatee", filter.delegatee);
  if (filter?.topicId !== undefined) params.set("topicId", filter.topicId);

  const query = params.toString();
  const res = await fetch(`/api/delegations${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch delegations");
  const json = await res.json();
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  return [];
}

export async function delegateVote(input: {
  delegator: string;
  delegatee: string;
  topicId?: string;
}): Promise<Delegation> {
  const res = await fetch("/api/delegations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.error?.message || "Failed to delegate voting power");
  }
  return (json?.data ?? json) as Delegation;
}

export async function revokeDelegationApi(input: {
  delegator: string;
  topicId?: string;
}): Promise<void> {
  const res = await fetch("/api/delegations", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.error?.message || "Failed to revoke delegation");
  }
}
