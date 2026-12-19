import type { Delegation, Topic } from "@/types/topic";

const utcDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatUtcDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return utcDateFormatter.format(date);
}

export function truncateAddress(address: string, head = 6, tail = 4): string {
  if (!address || address.length <= head + tail + 3) return address;
  return `${address.slice(0, head)}...${address.slice(-tail)}`;
}

export interface GovernanceStats {
  totalProposals: number;
  activeProposals: number;
  draftProposals: number;
  endedProposals: number;
  totalUpvotes: number;
  totalDownvotes: number;
  totalVotes: number;
  totalComments: number;
  uniqueParticipants: number;
  approvalRate: number;
}

export function computeGovernanceStats(topics: Topic[]): GovernanceStats {
  const participants = new Set<string>();
  let activeProposals = 0;
  let draftProposals = 0;
  let endedProposals = 0;
  let totalUpvotes = 0;
  let totalDownvotes = 0;
  let totalComments = 0;

  for (const topic of topics) {
    if (topic.status === "active") activeProposals += 1;
    else if (topic.status === "ended") endedProposals += 1;
    else draftProposals += 1;

    totalUpvotes += topic.upvotes;
    totalDownvotes += topic.downvotes;
    totalComments += topic.comments.length;

    if (topic.creator) participants.add(topic.creator.toLowerCase());
    for (const comment of topic.comments) {
      if (comment.author) participants.add(comment.author.toLowerCase());
    }
  }

  const totalVotes = totalUpvotes + totalDownvotes;
  const approvalRate =
    totalVotes > 0 ? Math.round((totalUpvotes / totalVotes) * 100) : 0;

  return {
    totalProposals: topics.length,
    activeProposals,
    draftProposals,
    endedProposals,
    totalUpvotes,
    totalDownvotes,
    totalVotes,
    totalComments,
    uniqueParticipants: participants.size,
    approvalRate,
  };
}

export interface LeaderboardEntry {
  address: string;
  proposalsCreated: number;
  commentsPosted: number;
  votesReceived: number;
  upvotesReceived: number;
  downvotesReceived: number;
  delegationsReceived: number;
  score: number;
}

export function buildLeaderboard(
  topics: Topic[],
  delegations: Delegation[] = [],
): LeaderboardEntry[] {
  const byAddress = new Map<string, LeaderboardEntry>();

  const ensure = (address: string) => {
    const key = address.toLowerCase();
    let entry = byAddress.get(key);
    if (!entry) {
      entry = {
        address,
        proposalsCreated: 0,
        commentsPosted: 0,
        votesReceived: 0,
        upvotesReceived: 0,
        downvotesReceived: 0,
        delegationsReceived: 0,
        score: 0,
      };
      byAddress.set(key, entry);
    }
    return entry;
  };

  for (const topic of topics) {
    if (topic.creator) {
      const entry = ensure(topic.creator);
      entry.proposalsCreated += 1;
      entry.upvotesReceived += topic.upvotes;
      entry.downvotesReceived += topic.downvotes;
      entry.votesReceived += topic.upvotes + topic.downvotes;
    }

    for (const comment of topic.comments) {
      if (comment.author) {
        const entry = ensure(comment.author);
        entry.commentsPosted += 1;
      }
    }
  }

  for (const delegation of delegations) {
    if (delegation.delegatee) {
      const entry = ensure(delegation.delegatee);
      entry.delegationsReceived += 1;
    }
  }

  return Array.from(byAddress.values()).map((entry) => ({
    ...entry,
    score:
      entry.proposalsCreated * 10 +
      entry.votesReceived * 2 +
      entry.commentsPosted * 3 +
      entry.delegationsReceived * 5,
  }));
}

export type ActivityType = "proposal" | "comment" | "vote" | "delegation";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actor: string;
  title: string;
  description: string;
  timestamp: string;
  topicId?: string;
  meta?: string;
}

export function buildActivityFeed(
  topics: Topic[],
  delegations: Delegation[] = [],
): ActivityItem[] {
  const items: ActivityItem[] = [];
  const topicTitles = new Map(topics.map((t) => [t.id, t.title]));

  for (const topic of topics) {
    const createdAt =
      topic.createdAt instanceof Date
        ? topic.createdAt.toISOString()
        : String(topic.createdAt);

    items.push({
      id: `proposal-${topic.id}`,
      type: "proposal",
      actor: topic.creator,
      title: topic.title,
      description:
        topic.description || "Created a new community governance proposal.",
      timestamp: createdAt,
      topicId: topic.id,
      meta: topic.status,
    });

    const totalVotes = topic.upvotes + topic.downvotes;
    if (totalVotes > 0) {
      const updatedAt =
        topic.updatedAt instanceof Date
          ? topic.updatedAt.toISOString()
          : String(topic.updatedAt);

      items.push({
        id: `vote-summary-${topic.id}`,
        type: "vote",
        actor: topic.creator,
        title: topic.title,
        description: `${topic.upvotes} upvotes and ${topic.downvotes} downvotes recorded on this proposal.`,
        timestamp: updatedAt,
        topicId: topic.id,
        meta: `${totalVotes} votes`,
      });
    }

    for (const comment of topic.comments) {
      const commentTime =
        comment.createdAt instanceof Date
          ? comment.createdAt.toISOString()
          : String(comment.createdAt);

      items.push({
        id: `comment-${topic.id}-${comment.id}`,
        type: "comment",
        actor: comment.author,
        title: topic.title,
        description: comment.content,
        timestamp: commentTime,
        topicId: topic.id,
      });
    }
  }

  for (const delegation of delegations) {
    const ts =
      delegation.updatedAt instanceof Date
        ? delegation.updatedAt.toISOString()
        : String(delegation.updatedAt);
    const topicTitle = delegation.topicId
      ? topicTitles.get(delegation.topicId)
      : undefined;

    items.push({
      id: `delegation-${delegation.id}`,
      type: "delegation",
      actor: delegation.delegator,
      title: topicTitle
        ? `Delegated vote on "${topicTitle}"`
        : "Global vote delegation",
      description: `Delegated voting power to ${truncateAddress(delegation.delegatee, 8, 6)}.`,
      timestamp: ts,
      topicId: delegation.topicId,
      meta: delegation.topicId ? "proposal" : "global",
    });
  }

  return items.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][],
): void {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
