"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import NewTopicForm from "@/components/NewTopicForm";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { createTopic } from "@/lib/topicApi";

export default function CreateProposalClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { evmAddress } = useEvmAddress();
  const { isSignedIn } = useIsSignedIn();
  const account = isSignedIn ? evmAddress : null;

  const handleCreateTopic = async (data: {
    title: string;
    description: string;
    startTime?: Date;
    endTime?: Date;
    restrictToSelf?: boolean;
  }) => {
    if (!account) return;

    try {
      await createTopic({
        ...data,
        creator: account,
        allow: data.restrictToSelf ? [account] : undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ["topics"] });
      toast.add({
        title: "Proposal created",
        description: "Your proposal has been submitted for voting.",
        type: "success",
      });
      router.push("/proposals");
    } catch (err) {
      toast.add({
        title: "Error creating proposal",
        description: (err as Error)?.message || "Failed to create proposal.",
        type: "error",
      });
    }
  };

  return (
    <div className="container mx-auto flex max-w-2xl flex-col gap-6 px-4 py-12">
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
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Create Proposal</h1>
          <p className="text-sm text-muted-foreground">
            Submit a new proposal for community voting. All data is recorded for
            transparent verification.
          </p>
        </div>
      </div>

      <NewTopicForm onSubmit={handleCreateTopic} />
    </div>
  );
}
