"use client";

import {
  Activity,
  BarChart3,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
  Users,
  Vote,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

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
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTopicsQuery } from "@/hooks/useTopicsQuery";
import {
  computeGovernanceStats,
  formatUtcDate,
  truncateAddress,
} from "@/lib/governance-data";
import type { Topic } from "@/types/topic";

const statusBadgeClasses: Record<Topic["status"], string> = {
  active: "bg-accent/10 text-accent border-accent/30",
  draft: "bg-primary/10 text-primary border-primary/30",
  ended: "bg-muted text-muted-foreground border-border",
};

export default function DashboardClient({
  initialTopics,
}: {
  initialTopics?: Topic[];
}) {
  const { data: topics, isLoading } = useTopicsQuery(initialTopics);
  const topicList = useMemo(
    () => (Array.isArray(topics) ? topics : []),
    [topics],
  );
  const stats = useMemo(() => computeGovernanceStats(topicList), [topicList]);

  const topProposals = useMemo(
    () =>
      [...topicList]
        .sort((a, b) => b.upvotes + b.downvotes - (a.upvotes + a.downvotes))
        .slice(0, 5),
    [topicList],
  );

  if (isLoading) {
    return (
      <div className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {["a", "b", "c", "d"].map((k) => (
            <Skeleton key={k} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (topicList.length === 0) {
    return (
      <div className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Governance analytics and proposal participation overview
          </p>
        </div>
        <Empty className="glass border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BarChart3 />
            </EmptyMedia>
            <EmptyTitle>No proposal data available yet</EmptyTitle>
            <EmptyDescription>
              Create your first proposal to populate governance analytics,
              voting sentiment, and participation metrics.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="hero"
              render={<Link href="/proposals/create" />}
              nativeButton={false}
            >
              Create Proposal
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const kpis = [
    {
      label: "Total Proposals",
      value: stats.totalProposals,
      sub: `${stats.activeProposals} active`,
      icon: Vote,
    },
    {
      label: "Votes Cast",
      value: stats.totalVotes,
      sub: `${stats.approvalRate}% approval`,
      icon: Activity,
    },
    {
      label: "Participants",
      value: stats.uniqueParticipants,
      sub: "Unique wallets",
      icon: Users,
    },
    {
      label: "Comments",
      value: stats.totalComments,
      sub: "Community replies",
      icon: MessageSquare,
    },
  ];

  const statusRows = [
    {
      label: "Active",
      count: stats.activeProposals,
      pct: Math.round((stats.activeProposals / stats.totalProposals) * 100),
      bar: "bg-accent",
    },
    {
      label: "Upcoming / Draft",
      count: stats.draftProposals,
      pct: Math.round((stats.draftProposals / stats.totalProposals) * 100),
      bar: "bg-primary",
    },
    {
      label: "Ended",
      count: stats.endedProposals,
      pct: Math.round((stats.endedProposals / stats.totalProposals) * 100),
      bar: "bg-muted-foreground",
    },
  ];

  const downvotePct =
    stats.totalVotes > 0
      ? Math.round((stats.totalDownvotes / stats.totalVotes) * 100)
      : 0;

  return (
    <div className="container mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Real-time analytics across proposals, votes, and community
            discussions
          </p>
        </div>
        <Button
          variant="hero-outline"
          size="sm"
          render={<Link href="/proposals" />}
          nativeButton={false}
        >
          View Proposals
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="glass">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{kpi.label}</CardDescription>
              <kpi.icon className="size-4 text-primary" />
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              <span className="text-3xl font-bold tabular-nums">
                {kpi.value}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {kpi.sub}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 2x2 Analytics Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="glass">
          <CardHeader>
            <CardTitle>Proposal Status Distribution</CardTitle>
            <CardDescription>
              Breakdown across active, upcoming, and ended proposals
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {statusRows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span>{row.label}</span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {row.count} ({row.pct}%)
                  </span>
                </div>
                <Progress value={row.pct} aria-label={row.label}>
                  <ProgressTrack className="h-2">
                    <ProgressIndicator className={row.bar} />
                  </ProgressTrack>
                </Progress>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Voting Sentiment</CardTitle>
            <CardDescription>
              Aggregate upvotes vs. downvotes across all proposals
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-upvote">
                  <ThumbsUp className="size-4" /> For / Upvotes
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {stats.totalUpvotes} ({stats.approvalRate}%)
                </span>
              </div>
              <Progress value={stats.approvalRate} aria-label="Upvotes share">
                <ProgressTrack className="h-2.5">
                  <ProgressIndicator className="bg-upvote" />
                </ProgressTrack>
              </Progress>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-downvote">
                  <ThumbsDown className="size-4" /> Against / Downvotes
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {stats.totalDownvotes} ({downvotePct}%)
                </span>
              </div>
              <Progress value={downvotePct} aria-label="Downvotes share">
                <ProgressTrack className="h-2.5">
                  <ProgressIndicator className="bg-downvote" />
                </ProgressTrack>
              </Progress>
            </div>
          </CardContent>
        </Card>

        <Card className="glass md:col-span-2">
          <CardHeader>
            <CardTitle>Top Proposals by Engagement</CardTitle>
            <CardDescription>
              Ranked by total votes cast across the community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proposal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Creator</TableHead>
                  <TableHead className="text-right">Votes</TableHead>
                  <TableHead className="text-right">Comments</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProposals.map((proposal) => (
                  <TableRow key={proposal.id}>
                    <TableCell className="max-w-xs truncate font-medium">
                      <Link
                        href={`/proposals/${proposal.id}`}
                        className="hover:text-primary hover:underline"
                      >
                        {proposal.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={statusBadgeClasses[proposal.status]}
                      >
                        {proposal.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {truncateAddress(proposal.creator)}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {proposal.upvotes + proposal.downvotes}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {proposal.comments.length}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {formatUtcDate(proposal.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
