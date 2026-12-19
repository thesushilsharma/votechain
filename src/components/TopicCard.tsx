"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
import { cn } from "cn";
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  MessageSquare,
  Plus,
  RefreshCw,
  Shield,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatUtcDate, truncateAddress } from "@/lib/governance-data";
import type { Topic } from "@/types/topic";

interface TopicCardProps {
  topic: Topic;
  onVote: (topicId: string, type: "up" | "down") => void;
  onComment: (topicId: string) => void;
  onSnapshot: (topicId: string) => void;
  snapshotRoot?: string;
  lastReceipt?: string;
  snapshotCount?: number;
  detailsOpen: boolean;
  onToggleDetails: () => void;
}

const statusClasses: Record<Topic["status"], string> = {
  active: "bg-accent/10 text-accent border-accent/30",
  draft: "bg-primary/10 text-primary border-primary/30",
  ended: "bg-muted text-muted-foreground border-border",
};

export function TopicCard({
  topic,
  onVote,
  onComment,
  onSnapshot,
  snapshotRoot,
  lastReceipt,
  snapshotCount,
  detailsOpen,
  onToggleDetails,
}: TopicCardProps) {
  const { isSignedIn } = useIsSignedIn();
  const { evmAddress } = useEvmAddress();
  const [allowInput, setAllowInput] = useState("");
  const [allowMsg, setAllowMsg] = useState("");
  const [allowList, setAllowList] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const totalVotes = topic.upvotes + topic.downvotes;
  const approvalPct = totalVotes > 0 ? (topic.upvotes / totalVotes) * 100 : 50;
  const isCreator = Boolean(
    isSignedIn &&
      evmAddress &&
      evmAddress.toLowerCase() === topic.creator.toLowerCase(),
  );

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

  const getScheduleText = () => {
    if (topic.startTime && topic.endTime) {
      const now = new Date();
      const startTime = new Date(topic.startTime);
      const endTime = new Date(topic.endTime);

      if (now < startTime) {
        return `Starts ${formatUtcDate(startTime)}`;
      }
      if (now > endTime) {
        return `Ended ${formatUtcDate(endTime)}`;
      }
      return `Ends ${formatUtcDate(endTime)}`;
    }
    return formatUtcDate(topic.createdAt);
  };

  return (
    <Card className="glass glass-hover flex h-full flex-col transition-transform duration-200 hover:-translate-y-0.5 group">
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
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
              <Badge variant="outline" className="font-mono text-xs">
                {Math.round(approvalPct)}% For
              </Badge>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" />
            {getScheduleText()}
          </span>
        </div>

        <CardTitle className="text-lg leading-snug transition-colors group-hover:text-primary">
          <Link href={`/proposals/${topic.id}`} className="hover:underline">
            {topic.title}
          </Link>
        </CardTitle>
        {topic.description && (
          <CardDescription className="line-clamp-2 leading-relaxed">
            {topic.description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-end gap-3">
        <div className="flex flex-col gap-2">
          <Progress value={approvalPct} aria-label="Approval ratio">
            <ProgressTrack className="h-2 bg-muted">
              <ProgressIndicator className="bg-gradient-to-r from-accent to-primary" />
            </ProgressTrack>
          </Progress>
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="flex items-center gap-1 text-upvote">
              <ThumbsUp className="size-3" /> {topic.upvotes} for
            </span>
            <span className="text-muted-foreground">{totalVotes} total</span>
            <span className="flex items-center gap-1 text-downvote">
              <ThumbsDown className="size-3" /> {topic.downvotes} against
            </span>
          </div>
        </div>
      </CardContent>

      <Separator />

      <CardFooter className="flex flex-col items-stretch gap-3 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onVote(topic.id, "up")}
              disabled={!isSignedIn || topic.status !== "active"}
              className="text-upvote hover:border-upvote/40 hover:bg-upvote/10 hover:text-upvote"
              aria-label={`Upvote ${topic.title}`}
            >
              <ThumbsUp data-icon="inline-start" />
              {topic.upvotes}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onVote(topic.id, "down")}
              disabled={!isSignedIn || topic.status !== "active"}
              className="text-downvote hover:border-downvote/40 hover:bg-downvote/10 hover:text-downvote"
              aria-label={`Downvote ${topic.title}`}
            >
              <ThumbsDown data-icon="inline-start" />
              {topic.downvotes}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onComment(topic.id)}
              aria-label={`Open comments for ${topic.title}`}
            >
              <MessageSquare data-icon="inline-start" />
              {topic.comments.length}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onSnapshot(topic.id)}
            >
              <Camera data-icon="inline-start" />
              <span className="hidden sm:inline">Snapshot</span>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {truncateAddress(topic.creator)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onToggleDetails}
              aria-expanded={detailsOpen}
            >
              Details
              {detailsOpen ? (
                <ChevronUp data-icon="inline-end" />
              ) : (
                <ChevronDown data-icon="inline-end" />
              )}
            </Button>
          </div>
        </div>

        {detailsOpen && (
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-3.5">
            {(lastReceipt || snapshotRoot) && (
              <div className="flex flex-wrap items-center gap-2">
                {lastReceipt && (
                  <Badge variant="outline" className="gap-1.5 font-mono">
                    Receipt: {lastReceipt.slice(0, 10)}...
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
                    <Shield className="size-3 text-accent" />
                    Root: {snapshotRoot.slice(0, 10)}...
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
              </div>
            )}

            {!lastReceipt && !snapshotRoot && !isCreator && (
              <p className="text-xs text-muted-foreground">
                Click{" "}
                <span className="font-medium text-foreground">Snapshot</span> or
                cast a vote to inspect cryptographic verification details.
              </p>
            )}

            {isCreator && (
              <div className="flex flex-col gap-2.5">
                <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Shield className="size-3.5 text-primary" />
                  Voter Allowlist (Creator Controls)
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    type="text"
                    placeholder="0x... voter address"
                    value={allowInput}
                    onChange={(e) => setAllowInput(e.target.value)}
                    className="h-8 flex-1 min-w-[180px] font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        setAllowMsg("");
                        const res = await fetch(
                          `/api/topics/${topic.id}/allowlist`,
                          {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ allow: [allowInput] }),
                          },
                        );
                        if (!res.ok) {
                          const j = await res.json().catch(() => ({}));
                          throw new Error(j?.error ?? "Failed to add voter");
                        }
                        setAllowMsg("Added");
                        setAllowInput("");
                        setTimeout(() => setAllowMsg(""), 2000);
                      } catch (e) {
                        setAllowMsg((e as Error)?.message ?? "Error");
                        setTimeout(() => setAllowMsg(""), 3000);
                      }
                    }}
                  >
                    <Plus data-icon="inline-start" />
                    Add
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      try {
                        const res = await fetch(
                          `/api/topics/${topic.id}/allowlist`,
                        );
                        if (!res.ok)
                          throw new Error("Failed to fetch allowlist");
                        const data = await res.json();
                        const list = data?.data?.allow ?? data?.allow;
                        setAllowList(Array.isArray(list) ? list : []);
                      } catch (e) {
                        setAllowMsg((e as Error)?.message ?? "Error");
                        setTimeout(() => setAllowMsg(""), 3000);
                      }
                    }}
                  >
                    <RefreshCw data-icon="inline-start" />
                    Refresh
                  </Button>
                </div>
                {allowMsg && (
                  <p className="text-xs text-muted-foreground">{allowMsg}</p>
                )}
                {allowList.length > 0 && (
                  <ul className="flex max-h-28 flex-col gap-1 overflow-auto rounded-md border bg-card/80 px-3 py-2 text-xs">
                    {allowList.map((addr) => (
                      <li
                        key={addr}
                        className="flex items-center justify-between gap-2"
                      >
                        <code className="font-mono">
                          {truncateAddress(addr, 10, 6)}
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
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
