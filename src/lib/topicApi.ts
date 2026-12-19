import type { Comment, Topic, Vote } from "@/types/topic";

export type CreateTopicInput = {
  title: string;
  description: string;
  startTime?: Date;
  endTime?: Date;
  creator: string;
  allow?: string[];
};

export async function createTopic(input: CreateTopicInput): Promise<Topic> {
  const response = await fetch("/api/topics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to create topic");
  }

  const json = await response.json();
  return (json?.data ?? json) as Topic;
}

export type VoteTopicInput = {
  topicId: string;
  type: Vote["type"];
  voter: string;
};

export type VoteResponse = {
  success: boolean;
  topicId: string;
  type: Vote["type"];
  voter: string;
  timestamp: string;
  receiptId?: string;
};

export async function voteTopic(input: VoteTopicInput): Promise<VoteResponse> {
  const response = await fetch(`/api/topics/${input.topicId}/vote`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: input.type,
      voter: input.voter,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to vote on topic");
  }

  const json = await response.json();
  return (json?.data ?? json) as VoteResponse;
}

export type CreateCommentInput = {
  topicId: string;
  content: string;
  author: string;
};

export async function createComment(
  input: CreateCommentInput,
): Promise<Comment> {
  const response = await fetch(`/api/topics/${input.topicId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      content: input.content,
      author: input.author,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create comment");
  }

  const json = await response.json();
  return (json?.data ?? json) as Comment;
}
