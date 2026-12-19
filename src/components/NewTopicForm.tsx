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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

interface NewTopicFormProps {
  onSubmit: (data: {
    title: string;
    description: string;
    startTime?: Date;
    endTime?: Date;
    restrictToSelf?: boolean;
  }) => void | Promise<void>;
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
      <ConnectWalletGate message="Connect your wallet to create a proposal" />
    );
  }

  return (
    <Card className="glass">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <Vote className="size-5 text-primary" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle>Create New Proposal</CardTitle>
            <CardDescription>
              Submit a new topic or governance proposal for community voting
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="topic-title">Title</FieldLabel>
              <Input
                id="topic-title"
                placeholder="Enter proposal title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="topic-description">Description</FieldLabel>
              <Textarea
                id="topic-description"
                placeholder="Describe your proposal, context, and expected impact..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
              <FieldDescription>
                Optional context shown on proposal cards and discussions.
              </FieldDescription>
            </Field>

            <FieldSet className="rounded-lg border bg-muted/30 p-4">
              <FieldLegend variant="label">Governance Options</FieldLegend>
              <FieldGroup className="gap-3">
                <Field orientation="horizontal">
                  <Checkbox
                    id="topic-scheduled"
                    checked={isScheduled}
                    onCheckedChange={(checked) => setIsScheduled(!!checked)}
                  />
                  <FieldLabel
                    htmlFor="topic-scheduled"
                    className="font-normal cursor-pointer"
                  >
                    <Calendar className="size-4 text-primary" />
                    Schedule voting period
                  </FieldLabel>
                </Field>

                <Field orientation="horizontal">
                  <Checkbox
                    id="topic-restrict-self"
                    checked={restrictToSelf}
                    onCheckedChange={(checked) => setRestrictToSelf(!!checked)}
                  />
                  <FieldLabel
                    htmlFor="topic-restrict-self"
                    className="font-normal cursor-pointer"
                  >
                    <ShieldCheck className="size-4 text-accent" />
                    Restrict voting to my wallet (allowlist)
                  </FieldLabel>
                </Field>
              </FieldGroup>
            </FieldSet>

            {isScheduled && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="start-time">
                    <Clock className="size-3.5 text-muted-foreground" />
                    Start Time
                  </FieldLabel>
                  <Input
                    id="start-time"
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="end-time">
                    <Clock className="size-3.5 text-muted-foreground" />
                    End Time
                  </FieldLabel>
                  <Input
                    id="end-time"
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </Field>
              </div>
            )}
          </FieldGroup>

          <Button
            type="submit"
            variant="hero"
            size="lg"
            disabled={isSubmitting || !title.trim()}
            className="w-full"
          >
            {isSubmitting ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Send data-icon="inline-start" />
            )}
            {isSubmitting ? "Submitting..." : "Submit Proposal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
