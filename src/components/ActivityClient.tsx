"use client";

import {
  Activity,
  ArrowRightLeft,
  Download,
  MessageSquare,
  Search,
  ThumbsUp,
  Vote,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDelegationsQuery } from "@/hooks/useDelegationsQuery";
import { useTopicsQuery } from "@/hooks/useTopicsQuery";
import {
  type ActivityType,
  buildActivityFeed,
  downloadCsv,
  formatUtcDate,
  truncateAddress,
} from "@/lib/governance-data";
import type { Delegation, Topic } from "@/types/topic";

const typeConfig: Record<
  ActivityType,
  { label: string; badgeClass: string; icon: typeof Vote }
> = {
  proposal: {
    label: "Proposal",
    badgeClass: "bg-primary/10 text-primary border-primary/30",
    icon: Vote,
  },
  vote: {
    label: "Votes",
    badgeClass: "bg-accent/10 text-accent border-accent/30",
    icon: ThumbsUp,
  },
  comment: {
    label: "Comment",
    badgeClass: "bg-secondary text-secondary-foreground border-border",
    icon: MessageSquare,
  },
  delegation: {
    label: "Delegation",
    badgeClass: "bg-primary/10 text-primary border-primary/30",
    icon: ArrowRightLeft,
  },
};

export default function ActivityClient({
  initialTopics,
  initialDelegations,
}: {
  initialTopics?: Topic[];
  initialDelegations?: Delegation[];
}) {
  const { data: topics, isLoading: topicsLoading } =
    useTopicsQuery(initialTopics);
  const { data: delegations, isLoading: delegationsLoading } =
    useDelegationsQuery(undefined, initialDelegations);
  const [tab, setTab] = useState<"all" | ActivityType>("all");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const isLoading = topicsLoading || delegationsLoading;

  const allItems = useMemo(() => {
    const topicList = Array.isArray(topics) ? topics : [];
    const delegationList = Array.isArray(delegations) ? delegations : [];
    return buildActivityFeed(topicList, delegationList);
  }, [topics, delegations]);

  const counts = useMemo(
    () => ({
      proposal: allItems.filter((i) => i.type === "proposal").length,
      vote: allItems.filter((i) => i.type === "vote").length,
      comment: allItems.filter((i) => i.type === "comment").length,
      delegation: allItems.filter((i) => i.type === "delegation").length,
    }),
    [allItems],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromTime = fromDate ? new Date(fromDate).getTime() : null;
    const toTime = toDate ? new Date(`${toDate}T23:59:59Z`).getTime() : null;

    return allItems.filter((item) => {
      if (tab !== "all" && item.type !== tab) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.actor.toLowerCase().includes(q)
      ) {
        return false;
      }
      const ts = new Date(item.timestamp).getTime();
      if (fromTime !== null && ts < fromTime) return false;
      if (toTime !== null && ts > toTime) return false;
      return true;
    });
  }, [allItems, tab, search, fromDate, toDate]);

  const handleExportCsv = () => {
    downloadCsv(
      "votechain-activity.csv",
      ["Type", "Actor", "Title", "Description", "Timestamp"],
      filtered.map((item) => [
        item.type,
        item.actor,
        item.title,
        item.description,
        item.timestamp,
      ]),
    );
  };

  return (
    <div className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Activity Feed</h1>
        <p className="text-sm text-muted-foreground">
          Live proposals, vote totals, delegations, and comments across
          VoteChain
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            {
              key: "vote",
              label: "Vote Summaries",
              value: counts.vote,
              icon: ThumbsUp,
            },
            {
              key: "proposal",
              label: "Proposals",
              value: counts.proposal,
              icon: Vote,
            },
            {
              key: "delegation",
              label: "Delegations",
              value: counts.delegation,
              icon: ArrowRightLeft,
            },
            {
              key: "comment",
              label: "Comments",
              value: counts.comment,
              icon: MessageSquare,
            },
          ] as const
        ).map((card) => (
          <Card
            key={card.key}
            className="glass cursor-pointer transition-colors hover:border-primary/40"
            onClick={() => setTab(tab === card.key ? "all" : card.key)}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{card.label}</CardDescription>
              <card.icon className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-bold tabular-nums">
                {card.value}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Controls */}
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as "all" | ActivityType)}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="vote">Votes</TabsTrigger>
            <TabsTrigger value="proposal">Proposals</TabsTrigger>
            <TabsTrigger value="delegation">Delegations</TabsTrigger>
            <TabsTrigger value="comment">Comments</TabsTrigger>
          </TabsList>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
          >
            <Download data-icon="inline-start" />
            Export CSV
          </Button>
        </div>

        <div className="flex flex-col gap-3 md:flex-row">
          <InputGroup className="h-9 flex-1 bg-muted/60">
            <InputGroupAddon align="inline-start">
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              placeholder="Search by address, title, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search activity feed"
            />
          </InputGroup>

          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="From date"
              className="h-9 w-40"
            />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="To date"
              className="h-9 w-40"
            />
          </div>
        </div>

        <TabsContent value={tab} className="mt-2">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {["a", "b", "c", "d"].map((k) => (
                <Skeleton key={k} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Empty className="glass border py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Activity />
                </EmptyMedia>
                <EmptyTitle>No activity yet</EmptyTitle>
                <EmptyDescription>
                  No matching proposals, votes, delegations, or comments were
                  found for the current filters.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((item) => {
                const cfg = typeConfig[item.type];
                const Icon = cfg.icon;
                return (
                  <Card key={item.id} className="glass">
                    <CardContent className="flex flex-col gap-2 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={cfg.badgeClass}>
                            <Icon className="mr-1 size-3" />
                            {cfg.label}
                          </Badge>
                          {item.meta && (
                            <Badge
                              variant="outline"
                              className="capitalize font-mono text-xs"
                            >
                              {item.meta}
                            </Badge>
                          )}
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                          {formatUtcDate(item.timestamp)}
                        </span>
                      </div>
                      {item.topicId ? (
                        <Link
                          href={`/proposals/${item.topicId}`}
                          className="font-semibold hover:text-primary hover:underline"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <h3 className="font-semibold">{item.title}</h3>
                      )}
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      <span className="font-mono text-xs text-muted-foreground">
                        by {truncateAddress(item.actor)}
                      </span>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
