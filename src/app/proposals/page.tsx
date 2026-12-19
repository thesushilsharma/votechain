import { Suspense } from "react";
import { ProposalCardSkeleton } from "@/components/ProposalCardSkeleton";
import ProposalsClient from "@/components/ProposalsClient";
import Providers from "@/context/coinbase-provider";
import { QueryProvider } from "@/context/query-provider";
import { loadInitialTopics } from "@/lib/topics-server";

async function ProposalsContent() {
  const initialTopics = await loadInitialTopics();
  return <ProposalsClient initialTopics={initialTopics} />;
}

function ProposalsFallback() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-4 md:grid-cols-2">
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
      </div>
    </div>
  );
}

export default function ProposalsPage() {
  return (
    <Providers>
      <QueryProvider>
        <Suspense fallback={<ProposalsFallback />}>
          <ProposalsContent />
        </Suspense>
      </QueryProvider>
    </Providers>
  );
}
