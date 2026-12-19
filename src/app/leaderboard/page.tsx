import { Suspense } from "react";

import LeaderboardClient from "@/components/LeaderboardClient";
import { Skeleton } from "@/components/ui/skeleton";
import Providers from "@/context/coinbase-provider";
import { QueryProvider } from "@/context/query-provider";
import { loadInitialDelegations, loadInitialTopics } from "@/lib/topics-server";

async function LeaderboardContent() {
  const [initialTopics, initialDelegations] = await Promise.all([
    loadInitialTopics(),
    loadInitialDelegations(),
  ]);
  return (
    <LeaderboardClient
      initialTopics={initialTopics}
      initialDelegations={initialDelegations}
    />
  );
}

export default function LeaderboardPage() {
  return (
    <Providers>
      <QueryProvider>
        <Suspense
          fallback={
            <div className="container mx-auto max-w-6xl px-4 py-12">
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          }
        >
          <LeaderboardContent />
        </Suspense>
      </QueryProvider>
    </Providers>
  );
}
