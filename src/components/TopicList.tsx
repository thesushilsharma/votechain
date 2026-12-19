"use client";

import { Vote } from "lucide-react";

import { ProposalCardSkeleton } from "@/components/ProposalCardSkeleton";
import { TopicCard } from "@/components/TopicCard";
import type { Topic } from "@/types/topic";

interface TopicListProps {
  topics?: Topic[];
  isLoading?: boolean;
  error?: unknown;
  emptyMessage?: string;
  onVote: (topicId: string, type: "up" | "down") => void;
  onComment: (topicId: string) => void;
  onSnapshot: (topicId: string) => void;
  snapshotRoots: Record<string, string>;
  lastReceipts: Record<string, string>;
  snapshotCounts: Record<string, number>;
  detailsOpen: Record<string, boolean>;
  onToggleDetails: (topicId: string) => void;
}

export default function TopicList({
  topics,
  isLoading,
  error,
  emptyMessage,
  onVote,
  onComment,
  onSnapshot,
  snapshotRoots,
  lastReceipts,
  snapshotCounts,
  detailsOpen,
  onToggleDetails,
}: TopicListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
        <ProposalCardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-xl p-10 text-center">
        <p className="font-medium text-destructive">Failed to load proposals</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please try again in a moment.
        </p>
      </div>
    );
  }

  if (!topics || topics.length === 0) {
    return (
      <div className="glass rounded-xl p-12 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Vote className="h-6 w-6 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">No proposals found</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {emptyMessage ??
            "Be the first to submit a proposal for the community!"}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          onVote={onVote}
          onComment={onComment}
          onSnapshot={onSnapshot}
          snapshotRoot={snapshotRoots[topic.id]}
          lastReceipt={lastReceipts[topic.id]}
          snapshotCount={snapshotCounts[topic.id]}
          detailsOpen={!!detailsOpen[topic.id]}
          onToggleDetails={() => onToggleDetails(topic.id)}
        />
      ))}
    </div>
  );
}
