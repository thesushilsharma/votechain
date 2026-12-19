import {
  ArrowRight,
  Blocks,
  Calendar,
  MessageSquare,
  Plus,
  Shield,
  Users,
  Vote,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { computeGovernanceStats } from "@/lib/governance-data";
import { loadInitialTopics } from "@/lib/topics-server";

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

async function LiveStatsRow() {
  const topics = (await loadInitialTopics()) ?? [];
  const stats = computeGovernanceStats(topics);

  const items = [
    { label: "Proposals Created", value: stats.totalProposals },
    { label: "Votes Cast", value: stats.totalVotes },
    { label: "Participants", value: stats.uniqueParticipants },
    { label: "Active Now", value: stats.activeProposals },
  ];

  return (
    <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
      {items.map((stat) => (
        <Card
          key={stat.label}
          className="glass text-center transition-shadow duration-300 hover:glow-primary"
        >
          <CardContent className="flex flex-col gap-1 p-5">
            <span className="text-2xl font-bold text-gradient md:text-3xl tabular-nums">
              {stat.value}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {stat.label}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
      {["a", "b", "c", "d"].map((key) => (
        <Card key={key} className="glass">
          <CardContent className="flex flex-col items-center gap-2 p-5">
            <Skeleton className="h-8 w-14" />
            <Skeleton className="h-3 w-24" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/40 py-20 md:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-background/70 to-background" />

        <div className="container relative z-10 mx-auto max-w-6xl px-4 text-center">
          <Badge variant="outline" className="mb-6 glass px-4 py-1.5 text-sm">
            <span className="mr-2 inline-block size-2 rounded-full bg-accent animate-pulse-glow" />
            Live on Base · Ethereum L2
          </Badge>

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
            <Button
              variant="hero"
              size="lg"
              render={<Link href="/proposals" />}
              nativeButton={false}
              className="px-8"
            >
              Explore Proposals
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button
              variant="hero-outline"
              size="lg"
              render={<Link href="/proposals/create" />}
              nativeButton={false}
              className="px-8"
            >
              <Plus data-icon="inline-start" />
              Create Proposal
            </Button>
          </div>

          <Suspense fallback={<StatsSkeleton />}>
            <LiveStatsRow />
          </Suspense>
        </div>
      </section>

      {/* Core Features */}
      <section className="container mx-auto max-w-6xl px-4 py-20">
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
            <Card
              key={feature.title}
              className="glass glass-hover group transition-transform duration-200 hover:-translate-y-1"
            >
              <CardHeader className="gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                  <feature.icon className="size-5 text-primary" />
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto max-w-5xl px-4 pb-8">
        <Card className="glass glow-primary relative overflow-hidden p-10 text-center md:p-14">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Ready to Shape the Future?
            </h2>
            <p className="max-w-lg text-sm text-muted-foreground md:text-base">
              Browse active proposals, review governance analytics, or submit
              your own idea for the community to vote on.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Button
                variant="hero"
                size="lg"
                render={<Link href="/proposals" />}
                nativeButton={false}
                className="px-8"
              >
                Get Started
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button
                variant="hero-outline"
                size="lg"
                render={<Link href="/dashboard" />}
                nativeButton={false}
                className="px-8"
              >
                View Dashboard
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
