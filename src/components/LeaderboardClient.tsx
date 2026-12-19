"use client";

import { Download, Search, Trophy } from "lucide-react";
import { useMemo, useState } from "react";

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
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDelegationsQuery } from "@/hooks/useDelegationsQuery";
import { useTopicsQuery } from "@/hooks/useTopicsQuery";
import {
  buildLeaderboard,
  downloadCsv,
  truncateAddress,
} from "@/lib/governance-data";
import type { Delegation, Topic } from "@/types/topic";

const filterItems = [
  { label: "All delegates", value: "all" },
  { label: "With delegators", value: "delegated" },
  { label: "Proposal creators", value: "creators" },
  { label: "Commenters", value: "commenters" },
];

const sortItems = [
  { label: "By Delegators", value: "delegators" },
  { label: "By Governance Score", value: "score" },
  { label: "By Votes Received", value: "votes" },
  { label: "By Proposals", value: "proposals" },
  { label: "By Comments", value: "comments" },
];

export default function LeaderboardClient({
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
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("delegators");

  const isLoading = topicsLoading || delegationsLoading;

  const entries = useMemo(() => {
    const topicList = Array.isArray(topics) ? topics : [];
    const delegationList = Array.isArray(delegations) ? delegations : [];
    const base = buildLeaderboard(topicList, delegationList);
    const q = search.trim().toLowerCase();

    return base
      .filter((entry) => {
        if (roleFilter === "delegated" && entry.delegationsReceived === 0) {
          return false;
        }
        if (roleFilter === "creators" && entry.proposalsCreated === 0) {
          return false;
        }
        if (roleFilter === "commenters" && entry.commentsPosted === 0) {
          return false;
        }
        if (q && !entry.address.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "delegators") {
          return (
            b.delegationsReceived - a.delegationsReceived || b.score - a.score
          );
        }
        if (sortBy === "votes") return b.votesReceived - a.votesReceived;
        if (sortBy === "proposals")
          return b.proposalsCreated - a.proposalsCreated;
        if (sortBy === "comments") return b.commentsPosted - a.commentsPosted;
        return b.score - a.score;
      });
  }, [topics, delegations, search, roleFilter, sortBy]);

  const handleExportCsv = () => {
    downloadCsv(
      "votechain-leaderboard.csv",
      [
        "Rank",
        "Address",
        "Delegators",
        "Proposals",
        "Votes Received",
        "Comments",
        "Score",
      ],
      entries.map((entry, idx) => [
        idx + 1,
        entry.address,
        entry.delegationsReceived,
        entry.proposalsCreated,
        entry.votesReceived,
        entry.commentsPosted,
        entry.score,
      ]),
    );
  };

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
      <div className="container relative z-10 mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Governance <span className="text-gradient">Leaderboard</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Top delegates ranked by delegated addresses, proposals, votes
            received, and discussion activity
          </p>
        </div>

        <DelegateVoting
          initialDelegations={(initialDelegations ?? []).filter(
            (d) => !d.topicId,
          )}
        />

        <Card className="glass">
          <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
            <InputGroup className="h-9 flex-1 bg-muted/60">
              <InputGroupAddon align="inline-start">
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                placeholder="Search by address..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search delegates by address"
              />
            </InputGroup>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                items={filterItems}
                value={roleFilter}
                onValueChange={(value) => {
                  if (value) setRoleFilter(value);
                }}
              >
                <SelectTrigger className="w-44" aria-label="Filter role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {filterItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Select
                items={sortItems}
                value={sortBy}
                onValueChange={(value) => {
                  if (value) setSortBy(value);
                }}
              >
                <SelectTrigger className="w-48" aria-label="Sort leaderboard">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {sortItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={entries.length === 0}
                onClick={handleExportCsv}
              >
                <Download data-icon="inline-start" />
                CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="size-5 text-primary" />
              All Delegates
            </CardTitle>
            <CardDescription>
              Live rankings calculated from delegations, proposals, votes
              received, and comments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col gap-3">
                {["a", "b", "c", "d", "e"].map((k) => (
                  <Skeleton key={k} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : entries.length === 0 ? (
              <Empty className="border py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Trophy />
                  </EmptyMedia>
                  <EmptyTitle>No delegates match this view</EmptyTitle>
                  <EmptyDescription>
                    Delegate voting power above or create a proposal to appear
                    on the leaderboard.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Rank</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead className="text-right">Delegators</TableHead>
                    <TableHead className="text-right">Proposals</TableHead>
                    <TableHead className="text-right">Votes Received</TableHead>
                    <TableHead className="text-right">Comments</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry, idx) => (
                    <TableRow key={entry.address}>
                      <TableCell>
                        <Badge
                          variant={idx < 3 ? "default" : "outline"}
                          className="font-mono"
                        >
                          #{idx + 1}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {truncateAddress(entry.address, 8, 6)}
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {entry.delegationsReceived}
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {entry.proposalsCreated}
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {entry.votesReceived}
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        {entry.commentsPosted}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-primary tabular-nums">
                        {entry.score}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
