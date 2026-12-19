import { Suspense } from "react";

import ActivityClient from "@/components/ActivityClient";
import { Skeleton } from "@/components/ui/skeleton";
import Providers from "@/context/coinbase-provider";
import { QueryProvider } from "@/context/query-provider";
import { loadInitialTopics } from "@/lib/topics-server";

async function ActivityContent() {
  const initialTopics = await loadInitialTopics();
  return <ActivityClient initialTopics={initialTopics} />;
}

export default function ActivityPage() {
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
          <ActivityContent />
        </Suspense>
      </QueryProvider>
    </Providers>
  );
}
