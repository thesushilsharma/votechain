import { getAllDelegations, getTopicById, getTopics } from "@/lib/topicsStore";
import type { Delegation, Topic } from "@/types/topic";

export async function loadInitialTopics(): Promise<Topic[] | undefined> {
  const baseUrl = process.env.API_BASE_URL;
  if (baseUrl) {
    try {
      const res = await fetch(`${baseUrl}api/topics`, {
        next: { tags: ["topics"] },
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json)) return json;
        if (Array.isArray(json?.data)) return json.data;
      }
    } catch {
      // Fall back to in-memory store
    }
  }
  return getTopics();
}

export async function loadInitialTopicById(
  id: string,
): Promise<Topic | undefined> {
  const baseUrl = process.env.API_BASE_URL;
  if (baseUrl) {
    try {
      const res = await fetch(`${baseUrl}api/topics/${id}`, {
        next: { tags: ["topics", `topic-${id}`] },
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.id) return json.data as Topic;
        if (json?.id) return json as Topic;
      }
    } catch {
      // Fall back to in-memory store
    }
  }
  return getTopicById(id);
}

export async function loadInitialDelegations(): Promise<Delegation[]> {
  const baseUrl = process.env.API_BASE_URL;
  if (baseUrl) {
    try {
      const res = await fetch(`${baseUrl}api/delegations`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json)) return json;
        if (Array.isArray(json?.data)) return json.data;
      }
    } catch {
      // Fall back to in-memory store
    }
  }
  return getAllDelegations();
}
