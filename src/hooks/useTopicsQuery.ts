"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries";
import type { Topic } from "@/types/topic";

export async function fetchTopics(): Promise<Topic[]> {
  const res = await fetch("/api/topics", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch topics");
  const json = await res.json();
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.data)) return json.data;
  return [];
}

export function useTopicsQuery(initialData?: Topic[]) {
  return useQuery({
    queryKey: queryKeys.topics,
    queryFn: fetchTopics,
    initialData,
  });
}
