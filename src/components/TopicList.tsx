"use client";

import { Vote } from "lucide-react";

import { ProposalCardSkeleton } from "@/components/ProposalCardSkeleton";
import { TopicCard } from "@/components/TopicCard";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
      <Empty className="glass border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Vote />
          </EmptyMedia>
          <EmptyTitle className="text-destructive">
            Failed to load proposals
          </EmptyTitle>
          <EmptyDescription>Please try again in a moment.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (!topics || topics.length === 0) {
    return (
      <Empty className="glass border py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Vote />
          </EmptyMedia>
          <EmptyTitle>No proposals found</EmptyTitle>
          <EmptyDescription>
            {emptyMessage ??
              "Be the first to submit a proposal for the community!"}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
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
