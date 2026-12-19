"use client";

import { useIsSignedIn } from "@coinbase/cdp-hooks";
import { Calendar, Clock, Send, ShieldCheck, Vote } from "lucide-react";
import { useState } from "react";

import { ConnectWalletGate } from "@/components/ConnectWalletGate";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface NewTopicFormProps {
  onSubmit: (data: {
    title: string;
    description: string;
    startTime?: Date;
    endTime?: Date;
    restrictToSelf?: boolean;
  }) => void;
}

export default function NewTopicForm({ onSubmit }: NewTopicFormProps) {
  const { isSignedIn } = useIsSignedIn();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [restrictToSelf, setRestrictToSelf] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        startTime: startTime ? new Date(startTime) : undefined,
        endTime: endTime ? new Date(endTime) : undefined,
        restrictToSelf,
      });

      setTitle("");
      setDescription("");
      setStartTime("");
      setEndTime("");
      setIsScheduled(false);
      setRestrictToSelf(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isSignedIn) {
    return (
      <ConnectWalletGate message="Connect your wallet to create a new proposal" />
    );
  }

  return (
    <Card className="glass overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Vote className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Create New Proposal</CardTitle>
            <CardDescription className="mt-1">
              Submit a new topic or governance proposal for the community to
              vote on
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="topic-title"
              className="block text-sm font-medium text-foreground"
            >
              Title
            </label>
            <Input
              id="topic-title"
              placeholder="Enter proposal title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="topic-description"
              className="block text-sm font-medium text-foreground"
            >
              Description{" "}
              <span className="text-xs font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <textarea
              id="topic-description"
              placeholder="Describe your proposal, context, and expected impact..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="flex w-full rounded-lg border border-border bg-muted/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/30 transition-all duration-200 resize-y"
            />
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-lg border border-border/60 bg-muted/40 p-3.5">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground select-none">
              <input
                type="checkbox"
                checked={isScheduled}
                onChange={(e) => setIsScheduled(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <Calendar className="h-4 w-4 text-primary" />
              Schedule voting period
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground select-none">
              <input
                type="checkbox"
                checked={restrictToSelf}
                onChange={(e) => setRestrictToSelf(e.target.checked)}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <ShieldCheck className="h-4 w-4 text-accent" />
              Restrict voting to my wallet (allowlist)
            </label>
          </div>

          {isScheduled && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="start-time"
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                >
                  <Clock className="h-3.5 w-3.5" />
                  Start Time
                </label>
                <Input
                  id="start-time"
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="end-time"
                  className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                >
                  <Clock className="h-3.5 w-3.5" />
                  End Time
                </label>
                <Input
                  id="end-time"
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="hero"
            size="lg"
            disabled={isSubmitting || !title.trim()}
            className="w-full"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? "Submitting..." : "Submit Proposal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
