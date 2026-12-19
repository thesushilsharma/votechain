"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
import { AuthButton } from "@coinbase/cdp-react/components/AuthButton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ArrowLeft,
  Camera,
  Check,
  Clock,
  Copy,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Shield,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DelegateVoting } from "@/components/DelegateVoting";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { formatUtcDate, truncateAddress } from "@/lib/governance-data";
import { queryKeys } from "@/lib/queries";
import { createComment, voteTopic } from "@/lib/topicApi";
import type { Delegation, Topic } from "@/types/topic";

const statusClasses: Record<Topic["status"], string> = {
  active: "bg-accent/10 text-accent border-accent/30",
  draft: "bg-primary/10 text-primary border-primary/30",
  ended: "bg-muted text-muted-foreground border-border",
};

const MAX_LEN = 280;

async function fetchTopicById(id: string): Promise<Topic | null> {
  const res = await fetch(`/api/topics/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch proposal");
  const json = await res.json();
  return (json?.data ?? json) as Topic;
}

export default function ProposalDetailClient({
  topicId,
  initialTopic,
  initialDelegations,
}: {
  topicId: string;
  initialTopic?: Topic;
  initialDelegations?: Delegation[];
}) {
  const { isSignedIn } = useIsSignedIn();
  const { evmAddress } = useEvmAddress();
  const account = isSignedIn ? evmAddress : null;
  const queryClient = useQueryClient();

  const { data: topic, isLoading } = useQuery({
    queryKey: queryKeys.topic(topicId),
    queryFn: () => fetchTopicById(topicId),
    initialData: initialTopic,
  });

  const [commentText, setCommentText] = useState("");
  const [snapshotRoot, setSnapshotRoot] = useState("");
  const [snapshotCount, setSnapshotCount] = useState<number | undefined>(
    undefined,
  );
  const [lastReceipt, setLastReceipt] = useState("");
  const [allowInput, setAllowInput] = useState("");
  const [allowList, setAllowList] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const voteMutation = useMutation({
    mutationFn: async (type: "up" | "down") => {
      if (!account) throw new Error("Connect your wallet to vote");
      return voteTopic({ topicId, type, voter: account });
    },
    onSuccess: async (res) => {
      if (res?.receiptId) {
        setLastReceipt(res.receiptId);
        toast.add({
          title: "Vote recorded",
          description: `Receipt: ${res.receiptId.slice(0, 18)}...`,
          type: "success",
        });
      } else {
        toast.add({ title: "Vote recorded", type: "success" });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.topic(topicId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.topics }),
      ]);
    },
    onError: (err) => {
      toast.add({
        title: "Vote failed",
        description: (err as Error)?.message || "Could not record vote.",
        type: "error",
      });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!account) throw new Error("Connect your wallet to comment");
      return createComment({ topicId, content, author: account });
    },
    onSuccess: async () => {
      setCommentText("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.topic(topicId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.topics }),
      ]);
      toast.add({ title: "Comment posted", type: "success" });
    },
    onError: (err) => {
      toast.add({
        title: "Comment failed",
        description: (err as Error)?.message || "Could not post comment.",
        type: "error",
      });
    },
  });

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleLoadSnapshot = async () => {
    try {
      const res = await fetch(`/api/topics/${topicId}/snapshot`);
      if (!res.ok) throw new Error("Failed to fetch snapshot");
      const data = await res.json();
      setSnapshotRoot(data?.root ?? "");
      setSnapshotCount(Array.isArray(data?.leaves) ? data.leaves.length : 0);
      toast.add({
        title: "Snapshot loaded",
        description: data?.root
          ? `Root: ${data.root.slice(0, 18)}...`
          : "No votes recorded in snapshot yet.",
        type: "info",
      });
    } catch (e) {
      toast.add({
        title: "Snapshot error",
        description: (e as Error)?.message ?? "Failed to load snapshot",
        type: "error",
      });
    }
  };

  const handleAddAllowlist = async () => {
    if (!allowInput.trim()) return;
    try {
      const res = await fetch(`/api/topics/${topicId}/allowlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allow: [allowInput.trim()] }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Failed to add voter");
      }
      setAllowInput("");
      toast.add({ title: "Voter added to allowlist", type: "success" });
    } catch (e) {
      toast.add({
        title: "Allowlist error",
        description: (e as Error)?.message ?? "Could not update allowlist",
        type: "error",
      });
    }
  };

  const handleRefreshAllowlist = async () => {
    try {
      const res = await fetch(`/api/topics/${topicId}/allowlist`);
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error?.message ?? "Failed to fetch allowlist");
      }
      const list = json?.data?.allow ?? json?.allow;
      setAllowList(Array.isArray(list) ? list : []);
    } catch (e) {
      toast.add({
        title: "Allowlist error",
        description: (e as Error)?.message ?? "Could not load allowlist",
        type: "error",
      });
    }
  };

  if (!isLoading && !topic) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <Empty className="glass border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Shield />
            </EmptyMedia>
            <EmptyTitle>Proposal not found</EmptyTitle>
            <EmptyDescription>
              This proposal may have been removed or the ID is invalid.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="hero-outline"
              render={<Link href="/proposals" />}
              nativeButton={false}
            >
              <ArrowLeft data-icon="inline-start" />
              Back to Proposals
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (!topic) return null;

  const totalVotes = topic.upvotes + topic.downvotes;
  const approvalPct = totalVotes > 0 ? (topic.upvotes / totalVotes) * 100 : 50;
  const isCreator = Boolean(
    isSignedIn &&
      evmAddress &&
      evmAddress.toLowerCase() === topic.creator.toLowerCase(),
  );

  return (
    <div className="container mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12">
      <div className="flex flex-col items-start gap-4">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/proposals" />}
          nativeButton={false}
          className="text-muted-foreground"
        >
          <ArrowLeft data-icon="inline-start" />
          Back to Proposals
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn("capitalize", statusClasses[topic.status])}
          >
            {topic.status === "active" && (
              <span className="mr-1 inline-block size-1.5 rounded-full bg-accent animate-pulse-glow" />
            )}
            {topic.status}
          </Badge>
          {totalVotes > 0 && (
            <Badge variant="outline" className="font-mono">
              {Math.round(approvalPct)}% For
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          {topic.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="font-mono">
            by {truncateAddress(topic.creator, 8, 6)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {topic.startTime && topic.endTime
              ? `${formatUtcDate(topic.startTime)} → ${formatUtcDate(topic.endTime)}`
              : `Created ${formatUtcDate(topic.createdAt)}`}
          </span>
        </div>
      </div>

      {/* Description */}
      <Card className="glass">
        <CardHeader>
          <CardTitle>Proposal Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {topic.description || "No description provided for this proposal."}
          </p>
        </CardContent>
      </Card>

      {/* Voting */}
      <Card className="glass">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Shield className="size-4 text-primary" />
              Cast Your Vote
            </CardTitle>
            <span className="font-mono text-xs text-muted-foreground">
              {totalVotes} total votes
            </span>
          </div>
          <CardDescription>
            Votes are recorded with a verifiable receipt ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Progress value={approvalPct} aria-label="Approval ratio">
              <ProgressTrack className="h-2.5 bg-muted">
                <ProgressIndicator className="bg-gradient-to-r from-accent to-primary" />
              </ProgressTrack>
            </Progress>
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-upvote">For: {topic.upvotes}</span>
              <span className="text-downvote">Against: {topic.downvotes}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={
                !isSignedIn ||
                topic.status !== "active" ||
                voteMutation.isPending
              }
              onClick={() => voteMutation.mutate("up")}
              className="text-upvote hover:border-upvote/40 hover:bg-upvote/10 hover:text-upvote"
            >
              <ThumbsUp data-icon="inline-start" />
              Vote For ({topic.upvotes})
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={
                !isSignedIn ||
                topic.status !== "active" ||
                voteMutation.isPending
              }
              onClick={() => voteMutation.mutate("down")}
              className="text-downvote hover:border-downvote/40 hover:bg-downvote/10 hover:text-downvote"
            >
              <ThumbsDown data-icon="inline-start" />
              Vote Against ({topic.downvotes})
            </Button>
          </div>

          {!isSignedIn && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3.5">
              <span className="text-xs text-muted-foreground">
                Sign in with your wallet to cast a vote.
              </span>
              <AuthButton />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delegation */}
      <DelegateVoting
        topicId={topic.id}
        initialDelegations={initialDelegations}
      />

      {/* Snapshot & Allowlist */}
      <Card className="glass">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <CardTitle>Cryptographic Verification</CardTitle>
              <CardDescription>
                Inspect vote snapshot Merkle root and voter allowlist
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLoadSnapshot}
            >
              <Camera data-icon="inline-start" />
              Load Snapshot
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {lastReceipt && (
              <Badge variant="outline" className="gap-1.5 font-mono">
                Receipt: {lastReceipt.slice(0, 12)}...
                <button
                  type="button"
                  onClick={() => copyValue("receipt", lastReceipt)}
                  className="text-primary hover:opacity-80"
                  aria-label="Copy receipt ID"
                >
                  {copiedKey === "receipt" ? (
                    <Check className="size-3 text-accent" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                </button>
              </Badge>
            )}
            {snapshotRoot && (
              <Badge variant="outline" className="gap-1.5 font-mono">
                Root: {snapshotRoot.slice(0, 12)}...
                <button
                  type="button"
                  onClick={() => copyValue("root", snapshotRoot)}
                  className="text-primary hover:opacity-80"
                  aria-label="Copy snapshot root"
                >
                  {copiedKey === "root" ? (
                    <Check className="size-3 text-accent" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                </button>
                {typeof snapshotCount === "number" && (
                  <span className="text-muted-foreground">
                    · {snapshotCount} leaves
                  </span>
                )}
              </Badge>
            )}
            {!lastReceipt && !snapshotRoot && (
              <p className="text-xs text-muted-foreground">
                No snapshot loaded yet. Click Load Snapshot to compute the
                current Merkle root.
              </p>
            )}
          </div>

          {isCreator && (
            <>
              <Separator />
              <div className="flex flex-col gap-3">
                <p className="text-xs font-medium text-foreground">
                  Voter Allowlist (Creator Controls)
                </p>
                <div className="flex flex-wrap gap-2">
                  <Input
                    placeholder="0x... voter address"
                    value={allowInput}
                    onChange={(e) => setAllowInput(e.target.value)}
                    className="flex-1 min-w-[200px] font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddAllowlist}
                  >
                    <Plus data-icon="inline-start" />
                    Add
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRefreshAllowlist}
                  >
                    <RefreshCw data-icon="inline-start" />
                    Refresh
                  </Button>
                </div>
                {allowList.length > 0 && (
                  <ul className="flex max-h-36 flex-col gap-1 overflow-auto rounded-lg border bg-muted/40 p-3 text-xs">
                    {allowList.map((addr) => (
                      <li
                        key={addr}
                        className="flex items-center justify-between gap-2"
                      >
                        <code className="font-mono">
                          {truncateAddress(addr, 10, 8)}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyValue(addr, addr)}
                          className="text-primary hover:underline"
                        >
                          {copiedKey === addr ? "Copied" : "Copy"}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Comments */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="size-4 text-primary" />
            Discussion ({topic.comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {topic.comments.length === 0 ? (
            <Empty className="border py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageSquare />
                </EmptyMedia>
                <EmptyTitle>No comments yet</EmptyTitle>
                <EmptyDescription>
                  Start the discussion with your thoughts on this proposal.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col gap-3">
              {topic.comments.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-primary">
                      {truncateAddress(entry.author)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatUtcDate(entry.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">{entry.content}</p>
                </div>
              ))}
            </div>
          )}

          <Separator />

          {isSignedIn ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                commentMutation.mutate(commentText.trim());
              }}
              className="flex flex-col gap-3"
            >
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="detail-comment">
                    Add a comment
                  </FieldLabel>
                  <Textarea
                    id="detail-comment"
                    placeholder="Share your perspective..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    maxLength={MAX_LEN}
                    rows={3}
                  />
                  <FieldDescription className="font-mono text-xs">
                    {commentText.length}/{MAX_LEN}
                  </FieldDescription>
                </Field>
              </FieldGroup>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="hero"
                  disabled={
                    commentMutation.isPending ||
                    !commentText.trim() ||
                    commentText.length > MAX_LEN
                  }
                >
                  {commentMutation.isPending ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <Send data-icon="inline-start" />
                  )}
                  {commentMutation.isPending ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <p className="text-sm text-muted-foreground">
                Sign in with your wallet to post a comment.
              </p>
              <AuthButton />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
