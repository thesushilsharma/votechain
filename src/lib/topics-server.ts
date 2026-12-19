import type { Topic } from "@/types/topic";

export async function loadInitialTopics(): Promise<Topic[] | undefined> {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) return undefined;

  try {
    const res = await fetch(`${baseUrl}api/topics`, {
      next: { tags: ["topics"] },
    });
    if (!res.ok) return undefined;
    const json = await res.json();
    if (Array.isArray(json)) return json;
    if (Array.isArray(json?.data)) return json.data;
    return undefined;
  } catch {
    return undefined;
  }
}
