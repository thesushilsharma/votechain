"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { CommentModal } from "@/components/CommentModal";
import TopicList from "@/components/TopicList";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { toast } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTopicsQuery } from "@/hooks/useTopicsQuery";
import { createComment, voteTopic } from "@/lib/topicApi";
import type { Topic } from "@/types/topic";

const filters = ["all", "active", "draft", "ended"] as const;
type FilterValue = (typeof filters)[number];

export default function ProposalsClient({
  initialTopics,
}: {
  initialTopics?: Topic[];
}) {
  const { evmAddress } = useEvmAddress();
  const { isSignedIn } = useIsSignedIn();
  const account = isSignedIn ? evmAddress : null;
  const queryClient = useQueryClient();
  const { data: topics, isLoading, error } = useTopicsQuery(initialTopics);

  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [snapshotRoots, setSnapshotRoots] = useState<Record<string, string>>(
    {},
  );
  const [snapshotCounts, setSnapshotCounts] = useState<Record<string, number>>(
    {},
  );
  const [lastReceipts, setLastReceipts] = useState<Record<string, string>>({});
  const [detailsOpen, setDetailsOpen] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<FilterValue>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("votechain.detailsOpen") || "{}";
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        setDetailsOpen(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveDetailsState = (next: Record<string, boolean>) => {
    try {
      localStorage.setItem("votechain.detailsOpen", JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const topicList = useMemo(
    () => (Array.isArray(topics) ? topics : []),
    [topics],
  );

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topicList.filter((t) => {
      const matchesStatus = filter === "all" || t.status === filter;
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [topicList, filter, search]);

  const voteMutation = useMutation({
    mutationFn: async ({
      topicId,
      type,
    }: {
      topicId: string;
      type: "up" | "down";
    }) => {
      if (!account) throw new Error("Not signed in");
      return voteTopic({ topicId, type, voter: account });
    },
    onMutate: async ({ topicId, type }) => {
      await queryClient.cancelQueries({ queryKey: ["topics"] });
      const previous = queryClient.getQueryData<Topic[]>(["topics"]);
      if (Array.isArray(previous)) {
        const next = previous.map((t) =>
          t.id === topicId
            ? {
                ...t,
                upvotes: type === "up" ? t.upvotes + 1 : t.upvotes,
                downvotes: type === "down" ? t.downvotes + 1 : t.downvotes,
              }
            : t,
        );
        queryClient.setQueryData(["topics"], next);
      }
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(["topics"], ctx.previous);
      }
      toast.add({
        title: "Vote failed",
        description: (err as Error)?.message || "Could not record vote.",
        type: "error",
      });
    },
    onSuccess: (res, { topicId }) => {
      if (res?.receiptId) {
        toast.add({
          title: "Vote recorded",
          description: `Receipt: ${res.receiptId.slice(0, 18)}...`,
          type: "success",
        });
        setLastReceipts((prev) => ({
          ...prev,
          [topicId]: res.receiptId ?? "",
        }));
      } else {
        toast.add({ title: "Vote recorded", type: "success" });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["topics"] });
    },
  });

  const handleVote = async (topicId: string, type: "up" | "down") => {
    await voteMutation.mutateAsync({ topicId, type });
  };

  const handleComment = (topicId: string) => {
    const topic = topicList.find((t) => t.id === topicId);
    if (topic) setSelectedTopic(topic);
  };

  const handleViewSnapshot = async (topicId: string) => {
    try {
      const res = await fetch(`/api/topics/${topicId}/snapshot`);
      if (!res.ok) throw new Error("Failed to fetch snapshot");
      const data = await res.json();
      setSnapshotRoots((prev) => ({ ...prev, [topicId]: data?.root ?? "" }));
      setSnapshotCounts((prev) => ({
        ...prev,
        [topicId]: Array.isArray(data?.leaves) ? data.leaves.length : 0,
      }));
      toast.add({
        title: "Snapshot loaded",
        description: `Root: ${(data?.root ?? "").slice(0, 18)}...`,
        type: "info",
      });
    } catch (e) {
      toast.add({
        title: "Snapshot error",
        description: (e as Error)?.message ?? "Failed to fetch snapshot",
        type: "error",
      });
    }
  };

  const handleToggleDetails = (topicId: string) => {
    const next = { ...detailsOpen, [topicId]: !detailsOpen[topicId] };
    setDetailsOpen(next);
    saveDetailsState(next);
  };

  const handleSubmitComment = async (content: string) => {
    if (!account || !selectedTopic) return;
    try {
      await createComment({
        topicId: selectedTopic.id,
        content,
        author: account,
      });
      setSelectedTopic(null);
      await queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.add({ title: "Comment posted", type: "success" });
    } catch (err) {
      toast.add({
        title: "Comment failed",
        description: (err as Error)?.message || "Could not post comment.",
        type: "error",
      });
    }
  };

  return (
    <div className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Proposals</h1>
          <p className="text-sm text-muted-foreground">
            Browse, verify snapshots, and vote on community proposals
          </p>
        </div>
        <Button
          variant="hero"
          size="sm"
          render={<Link href="/proposals/create" />}
          nativeButton={false}
        >
          <Plus data-icon="inline-start" />
          New Proposal
        </Button>
      </div>

      <InputGroup className="h-10 bg-muted/60">
        <InputGroupAddon align="inline-start">
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search proposals by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search proposals"
        />
      </InputGroup>

      <ToggleGroup
        value={[filter]}
        onValueChange={(values) => {
          const next = values[0] as FilterValue | undefined;
          if (next) setFilter(next);
        }}
        spacing={2}
        aria-label="Filter proposals by status"
      >
        {filters.map((value) => (
          <ToggleGroupItem key={value} value={value} className="capitalize">
            {value === "draft" ? "Upcoming" : value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <TopicList
        topics={filteredTopics}
        isLoading={isLoading}
        error={error}
        emptyMessage={
          search.trim()
            ? `No proposals matching "${search.trim()}".`
            : filter !== "all"
              ? `No ${filter === "draft" ? "upcoming" : filter} proposals found for this filter.`
              : "No proposals found yet."
        }
        onVote={handleVote}
        onComment={handleComment}
        onSnapshot={handleViewSnapshot}
        snapshotRoots={snapshotRoots}
        lastReceipts={lastReceipts}
        snapshotCounts={snapshotCounts}
        detailsOpen={detailsOpen}
        onToggleDetails={handleToggleDetails}
      />

      {selectedTopic && (
        <CommentModal
          topic={selectedTopic}
          isOpen={!!selectedTopic}
          onClose={() => setSelectedTopic(null)}
          onSubmitComment={handleSubmitComment}
        />
      )}
    </div>
  );
}
