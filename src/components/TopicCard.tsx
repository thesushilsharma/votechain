"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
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
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatUtcDate(value: Date | string) {
  return dateFormatter.format(new Date(value));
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
    <article className="glass glass-hover flex h-full flex-col rounded-xl p-6 transition-transform duration-200 hover:-translate-y-0.5 group">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={`capitalize ${statusClasses[topic.status]}`}
          >
            {topic.status === "active" && (
              <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse-glow" />
            )}
            {topic.status}
          </Badge>
          {totalVotes > 0 && (
            <Badge
              variant="outline"
              className="font-mono text-xs text-muted-foreground"
            >
              {Math.round(approvalPct)}% For
            </Badge>
          )}
        </div>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {getScheduleText()}
        </span>
      </div>

      <h3 className="text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
        {topic.title}
      </h3>

      {topic.description && (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {topic.description}
        </p>
      )}

      <div className="mt-5 mb-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-primary transition-all duration-500 ease-out"
            style={{ width: `${approvalPct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs font-mono">
          <span className="flex items-center gap-1 text-upvote">
            <ThumbsUp className="h-3 w-3" /> {topic.upvotes} for
          </span>
          <span className="text-muted-foreground">{totalVotes} total</span>
          <span className="flex items-center gap-1 text-downvote">
            <ThumbsDown className="h-3 w-3" /> {topic.downvotes} against
          </span>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onVote(topic.id, "up")}
            disabled={!isSignedIn || topic.status !== "active"}
            className="h-8 gap-1 px-2.5 text-upvote hover:border-upvote/40 hover:bg-upvote/10 hover:text-upvote"
            aria-label={`Upvote ${topic.title}`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            <span>{topic.upvotes}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onVote(topic.id, "down")}
            disabled={!isSignedIn || topic.status !== "active"}
            className="h-8 gap-1 px-2.5 text-downvote hover:border-downvote/40 hover:bg-downvote/10 hover:text-downvote"
            aria-label={`Downvote ${topic.title}`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            <span>{topic.downvotes}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onComment(topic.id)}
            className="h-8 gap-1 px-2.5 text-muted-foreground hover:text-foreground"
            aria-label={`Open comments for ${topic.title}`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{topic.comments.length}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onSnapshot(topic.id)}
            className="h-8 gap-1 px-2.5 text-muted-foreground hover:text-foreground"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Snapshot</span>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            {topic.creator.slice(0, 6)}...{topic.creator.slice(-4)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleDetails}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
            aria-expanded={detailsOpen}
          >
            Details
            {detailsOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>

      {detailsOpen && (
        <div className="mt-4 space-y-3 rounded-lg border border-border/60 bg-muted/40 p-3.5">
          {(lastReceipt || snapshotRoot) && (
            <div className="flex flex-wrap items-center gap-2">
              {lastReceipt && (
                <div className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-card/80 px-2.5 py-1 text-xs">
                  <span className="text-muted-foreground">Receipt:</span>
                  <code className="font-mono text-foreground">
                    {lastReceipt.slice(0, 10)}...
                  </code>
                  <button
                    type="button"
                    onClick={() => copyValue("receipt", lastReceipt)}
                    className="text-primary hover:text-primary/80"
                    aria-label="Copy receipt ID"
                  >
                    {copiedKey === "receipt" ? (
                      <Check className="h-3 w-3 text-accent" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              )}
              {snapshotRoot && (
                <div className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-card/80 px-2.5 py-1 text-xs">
                  <Shield className="h-3 w-3 text-accent" />
                  <span className="text-muted-foreground">Root:</span>
                  <code className="font-mono text-foreground">
                    {snapshotRoot.slice(0, 10)}...
                  </code>
                  <button
                    type="button"
                    onClick={() => copyValue("root", snapshotRoot)}
                    className="text-primary hover:text-primary/80"
                    aria-label="Copy snapshot root"
                  >
                    {copiedKey === "root" ? (
                      <Check className="h-3 w-3 text-accent" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                  {typeof snapshotCount === "number" && (
                    <span className="text-muted-foreground">
                      · {snapshotCount} leaves
                    </span>
                  )}
                </div>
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
            <div className="space-y-2.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Shield className="h-3.5 w-3.5 text-primary" />
                Voter Allowlist (Creator Controls)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="text"
                  placeholder="0x... voter address"
                  value={allowInput}
                  onChange={(e) => setAllowInput(e.target.value)}
                  className="h-8 flex-1 min-w-[180px] bg-card font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 px-2.5 text-xs"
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
                  <Plus className="h-3 w-3" />
                  Add
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 px-2.5 text-xs"
                  onClick={async () => {
                    try {
                      const res = await fetch(
                        `/api/topics/${topic.id}/allowlist`,
                      );
                      if (!res.ok) throw new Error("Failed to fetch allowlist");
                      const data = await res.json();
                      setAllowList(
                        Array.isArray(data?.allow) ? data.allow : [],
                      );
                    } catch (e) {
                      setAllowMsg((e as Error)?.message ?? "Error");
                      setTimeout(() => setAllowMsg(""), 3000);
                    }
                  }}
                >
                  <RefreshCw className="h-3 w-3" />
                  Refresh
                </Button>
              </div>
              {allowMsg && (
                <p className="text-xs text-muted-foreground">{allowMsg}</p>
              )}
              {allowList.length > 0 && (
                <div className="max-h-28 overflow-auto rounded-md border border-border/60 bg-card/80 px-3 py-2 text-xs">
                  <ul className="space-y-1">
                    {allowList.map((addr) => (
                      <li
                        key={addr}
                        className="flex items-center justify-between gap-2"
                      >
                        <code className="font-mono">
                          {addr.slice(0, 10)}...{addr.slice(-6)}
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
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
