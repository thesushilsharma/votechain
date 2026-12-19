import { Suspense } from "react";

import ProposalDetailClient from "@/components/ProposalDetailClient";
import { Skeleton } from "@/components/ui/skeleton";
import Providers from "@/context/coinbase-provider";
import { QueryProvider } from "@/context/query-provider";
import {
  loadInitialDelegations,
  loadInitialTopicById,
} from "@/lib/topics-server";

async function ProposalDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [topic, allDelegations] = await Promise.all([
    loadInitialTopicById(id),
    loadInitialDelegations(),
  ]);
  const topicDelegations = allDelegations.filter((d) => d.topicId === id);

  return (
    <ProposalDetailClient
      topicId={id}
      initialTopic={topic}
      initialDelegations={topicDelegations}
    />
  );
}

export default function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Providers>
      <QueryProvider>
        <Suspense
          fallback={
            <div className="container mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-56 w-full rounded-xl" />
            </div>
          }
        >
          <ProposalDetailContent params={params} />
        </Suspense>
      </QueryProvider>
    </Providers>
  );
}
