import { Suspense } from "react";

import HomeClient from "@/components/HomeClient";
import { ProposalCardSkeleton } from "@/components/ProposalCardSkeleton";
import Providers from "@/context/coinbase-provider";
import { QueryProvider } from "@/context/query-provider";
import type { Topic } from "@/types/topic";

async function loadInitialTopics(): Promise<Topic[] | undefined> {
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

async function HomeContent() {
  const initialTopics = await loadInitialTopics();
  return <HomeClient initialTopics={initialTopics} />;
}

function HomeFallback() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-16">
      <div className="grid gap-4 md:grid-cols-2">
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Providers>
      <QueryProvider>
        <Suspense fallback={<HomeFallback />}>
          <HomeContent />
        </Suspense>
      </QueryProvider>
    </Providers>
  );
}
