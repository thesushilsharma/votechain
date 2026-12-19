"use client";

import { useIsSignedIn } from "@coinbase/cdp-hooks";
import { AuthButton } from "@coinbase/cdp-react/components/AuthButton";
import { MessageSquare, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatUtcDate, truncateAddress } from "@/lib/governance-data";
import type { Topic } from "@/types/topic";

interface CommentModalProps {
  topic: Topic;
  isOpen: boolean;
  onClose: () => void;
  onSubmitComment: (content: string) => void | Promise<void>;
}

const MAX_LEN = 280;

export function CommentModal({
  topic,
  isOpen,
  onClose,
  onSubmitComment,
}: CommentModalProps) {
  const { isSignedIn } = useIsSignedIn();
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !isSignedIn) return;

    setIsSubmitting(true);
    try {
      await onSubmitComment(comment.trim());
      setComment("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      if (!isSubmitting && comment.trim() && isSignedIn) {
        void handleSubmit(e as unknown as React.FormEvent);
      }
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="size-4 text-primary" />
            Discussion ({topic.comments.length})
          </DialogTitle>
          <DialogDescription className="truncate">
            {topic.title}
          </DialogDescription>
        </DialogHeader>

        <div className="flex max-h-64 flex-col gap-3 overflow-y-auto pr-1">
          {topic.comments.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageSquare />
                </EmptyMedia>
                <EmptyTitle>No comments yet</EmptyTitle>
                <EmptyDescription>
                  Be the first to share your perspective on this proposal.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            topic.comments.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-primary">
                    {truncateAddress(entry.author)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatUtcDate(entry.createdAt)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground">
                  {entry.content}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="size-3 text-upvote" />
                    {entry.upvotes}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ThumbsDown className="size-3 text-downvote" />
                    {entry.downvotes}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <Separator />

        {isSignedIn ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="comment-textarea">
                  Add a comment
                </FieldLabel>
                <Textarea
                  id="comment-textarea"
                  placeholder="Share your thoughts on this proposal..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={onKeyDown}
                  maxLength={MAX_LEN}
                  rows={3}
                  disabled={isSubmitting}
                />
                <div className="flex items-center justify-between">
                  <FieldDescription className="font-mono text-xs">
                    {comment.length}/{MAX_LEN}
                  </FieldDescription>
                  <FieldDescription className="text-xs">
                    Ctrl/Cmd + Enter to submit
                  </FieldDescription>
                </div>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="hero"
                disabled={
                  isSubmitting || !comment.trim() || comment.length > MAX_LEN
                }
              >
                {isSubmitting ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Send data-icon="inline-start" />
                )}
                {isSubmitting ? "Posting..." : "Post Comment"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <p className="text-sm text-muted-foreground">
              Sign in with your wallet to join the discussion
            </p>
            <AuthButton />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
