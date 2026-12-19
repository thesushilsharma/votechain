"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Blocks,
  Calendar,
  MessageSquare,
  Plus,
  Search,
  Shield,
  Users,
  Vote,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { CommentModal } from "@/components/CommentModal";
import NewTopicForm from "@/components/NewTopicForm";
import TopicList from "@/components/TopicList";
import { Button } from "@/components/ui/button";
import { useTopicsQuery } from "@/hooks/useTopicsQuery";
import { createComment, createTopic, voteTopic } from "@/lib/topicApi";
import type { Topic } from "@/types/topic";

const features = [
  {
    icon: Calendar,
    title: "Scheduled Voting",
    description:
      "Set custom start and end windows for proposals. Ideal for elections, DAO governance, or community polls.",
  },
  {
    icon: Vote,
    title: "Real-Time Voting",
    description:
      "Instant upvote and downvote actions with optimistic updates and live approval bars.",
  },
  {
    icon: MessageSquare,
    title: "On-Chain Comments",
    description:
      "Public discussions tied directly to proposals for transparent, auditable community feedback.",
  },
  {
    icon: Shield,
    title: "Immutable Audit Trail",
    description:
      "Cryptographic receipts and Merkle snapshot roots keep every vote verifiable and tamper-resistant.",
  },
  {
    icon: Blocks,
    title: "Modular Architecture",
    description:
      "Designed to plug cleanly into Base smart contracts, allowlists, and Coinbase embedded wallets.",
  },
  {
    icon: Users,
    title: "Community Powered",
    description:
      "Built for communities of every size — from small working groups to global DAOs.",
  },
];

const filters = ["all", "active", "draft", "ended"] as const;
type FilterValue = (typeof filters)[number];

export default function HomeClient({
  initialTopics,
}: {
  initialTopics?: Topic[];
}) {
  const { evmAddress } = useEvmAddress();
  const { isSignedIn } = useIsSignedIn();
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const { data: topics, isLoading, error } = useTopicsQuery(initialTopics);
  const account = isSignedIn ? evmAddress : null;
  const [toast, setToast] = useState<string | null>(null);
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
  const queryClient = useQueryClient();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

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

  const stats = useMemo(() => {
    const activeCount = topicList.filter((t) => t.status === "active").length;
    const totalVotes = topicList.reduce(
      (sum, t) => sum + t.upvotes + t.downvotes,
      0,
    );
    const totalComments = topicList.reduce(
      (sum, t) => sum + t.comments.length,
      0,
    );
    return [
      { label: "Proposals", value: topicList.length },
      { label: "Active Now", value: activeCount },
      { label: "Votes Cast", value: totalVotes },
      { label: "Comments", value: totalComments },
    ];
  }, [topicList]);

  const handleCreateTopic = async (data: {
    title: string;
    description: string;
    startTime?: Date;
    endTime?: Date;
    restrictToSelf?: boolean;
  }) => {
    if (!account) return;

    try {
      await createTopic({
        ...data,
        creator: account,
        allow: data.restrictToSelf ? [account] : undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ["topics"] });
      showToast("Proposal created!");
    } catch (err) {
      console.error("Failed to create topic:", err);
      showToast((err as Error)?.message || "Failed to create proposal");
    }
  };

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
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(["topics"], ctx.previous);
      }
      showToast((_err as Error)?.message || "Failed to vote");
    },
    onSuccess: (res, { topicId }) => {
      if (res?.receiptId) {
        showToast(`Vote recorded · Receipt: ${res.receiptId.slice(0, 16)}...`);
        setLastReceipts((prev) => ({
          ...prev,
          [topicId]: res.receiptId ?? "",
        }));
      } else {
        showToast("Vote recorded.");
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
    const topic = topics?.find((t) => t.id === topicId);
    if (topic) {
      setSelectedTopic(topic);
    }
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
      showToast(`Snapshot root: ${(data?.root ?? "").slice(0, 18)}...`);
    } catch (e) {
      showToast((e as Error)?.message ?? "Snapshot error");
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
      showToast("Comment posted!");
    } catch (err) {
      console.error("Failed to post comment:", err);
      showToast((err as Error)?.message || "Failed to post comment");
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 py-20 md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-background/70 to-background" />

        <div className="container relative z-10 mx-auto max-w-6xl px-4 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 glass px-4 py-1.5 text-sm text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse-glow" />
            Live on Base · Ethereum L2
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl">
            Transparent Voting
            <br />
            <span className="text-gradient">On the Blockchain</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Decentralized voting and discussions — secured by cryptographic
            snapshots, powered by the community.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#proposals"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-gradient-to-r from-primary to-accent px-8 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:shadow-primary/25 hover:brightness-110 active:scale-[0.98]"
            >
              Explore Proposals
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#create-proposal"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-primary/50 bg-transparent px-8 text-base font-medium text-foreground transition-all hover:border-primary hover:bg-primary/10 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              Create Proposal
            </a>
          </div>

          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-xl p-4 text-center transition-shadow duration-300 hover:glow-primary"
              >
                <p className="text-2xl font-bold text-gradient md:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proposals Section */}
      <section
        id="proposals"
        className="container mx-auto max-w-6xl px-4 py-14"
      >
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Proposals</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse, verify snapshots, and vote on community proposals
            </p>
          </div>
          <a
            href="#create-proposal"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-gradient-to-r from-primary to-accent px-4 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            New Proposal
          </a>
        </div>

        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            className="w-full rounded-lg border border-border bg-muted/70 py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-glow"
            placeholder="Search proposals by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search proposals"
          />
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {filters.map((value) => (
            <Button
              key={value}
              type="button"
              variant={filter === value ? "default" : "ghost"}
              size="sm"
              onClick={() => setFilter(value)}
              className="capitalize"
            >
              {value}
            </Button>
          ))}
        </div>

        <TopicList
          topics={filteredTopics}
          isLoading={isLoading}
          error={error}
          emptyMessage={
            search.trim()
              ? `No proposals matching "${search.trim()}".`
              : filter !== "all"
                ? `No ${filter} proposals yet.`
                : undefined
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
      </section>

      {/* Create Proposal Section */}
      <section
        id="create-proposal"
        className="container mx-auto max-w-3xl px-4 py-10"
      >
        <NewTopicForm onSubmit={handleCreateTopic} />
      </section>

      {/* Core Features Section */}
      <section className="container mx-auto max-w-6xl px-4 py-16">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Core <span className="text-gradient">Features</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
            Everything you need for transparent, decentralized governance.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="glass glass-hover group rounded-xl p-6 transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {selectedTopic && (
        <CommentModal
          topic={selectedTopic}
          isOpen={!!selectedTopic}
          onClose={() => setSelectedTopic(null)}
          onSubmitComment={handleSubmitComment}
        />
      )}

      {toast && (
        <output
          aria-live="polite"
          className="glass fixed bottom-5 right-5 z-50 rounded-lg border-accent/40 px-4 py-2.5 text-sm font-medium text-foreground shadow-lg glow-accent"
        >
          {toast}
        </output>
      )}
    </div>
  );
}
