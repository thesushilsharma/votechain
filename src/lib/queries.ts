export const queryKeys = {
  topics: ["topics"] as const,
  topic: (id: string) => ["topic", id] as const,
  delegations: (filter?: {
    delegator?: string;
    delegatee?: string;
    topicId?: string;
  }) =>
    [
      "delegations",
      filter?.topicId ?? "all",
      filter?.delegator ?? "",
      filter?.delegatee ?? "",
    ] as const,
};
