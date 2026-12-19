"use client";

import { useIsSignedIn } from "@coinbase/cdp-hooks";
import { AuthButton } from "@coinbase/cdp-react/components/AuthButton";
import { MessageSquare, Send, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { Topic } from "@/types/topic";

interface CommentModalProps {
  topic: Topic;
  isOpen: boolean;
  onClose: () => void;
  onSubmitComment: (content: string) => void | Promise<void>;
}

const MAX_LEN = 280;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function CommentModal({
  topic,
  isOpen,
  onClose,
  onSubmitComment,
}: CommentModalProps) {
  const { isSignedIn } = useIsSignedIn();
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      textareaRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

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
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="comments-dialog-title"
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-border/60 bg-card/95 p-0 text-card-foreground shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-border/50 p-6">
        <div className="min-w-0">
          <h1
            id="comments-dialog-title"
            className="flex items-center gap-2 text-lg font-semibold"
          >
            <MessageSquare className="h-5 w-5 text-primary" />
            Discussion ({topic.comments.length})
          </h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {topic.title}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close discussion dialog"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-4 p-6">
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {topic.comments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No comments yet. Be the first to share your perspective!
            </div>
          ) : (
            topic.comments.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-border/60 bg-muted/40 p-3.5"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-primary">
                    {entry.author.slice(0, 6)}...{entry.author.slice(-4)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {dateFormatter.format(new Date(entry.createdAt))}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground">
                  {entry.content}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="h-3 w-3 text-upvote" />
                    {entry.upvotes}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ThumbsDown className="h-3 w-3 text-downvote" />
                    {entry.downvotes}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {isSignedIn ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              ref={textareaRef}
              placeholder="Share your thoughts on this proposal..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={MAX_LEN}
              rows={3}
              className="flex w-full rounded-lg border border-border bg-muted/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-glow disabled:cursor-not-allowed disabled:opacity-50 resize-y"
              disabled={isSubmitting}
              aria-label="Comment"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-mono">
                {comment.length}/{MAX_LEN}
              </span>
              <span>Ctrl/Cmd + Enter to submit</span>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => dialogRef.current?.close()}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="hero"
                disabled={
                  isSubmitting || !comment.trim() || comment.length > MAX_LEN
                }
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Posting..." : "Post Comment"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3 rounded-lg border border-border/60 bg-muted/30 p-5 text-center">
            <p className="text-sm text-muted-foreground">
              Sign in with your wallet to join the discussion
            </p>
            <div className="flex justify-center">
              <AuthButton />
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
