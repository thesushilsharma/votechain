"use client";

import { useEvmAddress, useIsSignedIn } from "@coinbase/cdp-hooks";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRightLeft, Trash2, Users } from "lucide-react";
import { useMemo, useState } from "react";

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
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useDelegationsQuery } from "@/hooks/useDelegationsQuery";
import { delegateVote, revokeDelegationApi } from "@/lib/delegationApi";
import { truncateAddress } from "@/lib/governance-data";
import { queryKeys } from "@/lib/queries";
import type { Delegation } from "@/types/topic";

export function DelegateVoting({
  topicId,
  initialDelegations,
}: {
  topicId?: string;
  initialDelegations?: Delegation[];
}) {
  const { isSignedIn } = useIsSignedIn();
  const { evmAddress } = useEvmAddress();
  const queryClient = useQueryClient();
  const [delegateeInput, setDelegateeInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filter = topicId ? { topicId } : { topicId: "" };
  const { data: delegations } = useDelegationsQuery(filter, initialDelegations);

  const allDelegations = useMemo(
    () => (Array.isArray(delegations) ? delegations : []),
    [delegations],
  );

  const myDelegation = useMemo(() => {
    if (!evmAddress) return null;
    const addr = evmAddress.toLowerCase();
    return (
      allDelegations.find((d) => d.delegator.toLowerCase() === addr) ?? null
    );
  }, [allDelegations, evmAddress]);

  const incomingDelegators = useMemo(() => {
    if (!evmAddress) return [];
    const addr = evmAddress.toLowerCase();
    return allDelegations.filter((d) => d.delegatee.toLowerCase() === addr);
  }, [allDelegations, evmAddress]);

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.delegations(filter),
      }),
      queryClient.invalidateQueries({ queryKey: queryKeys.delegations() }),
    ]);
  };

  const delegateMutation = useMutation({
    mutationFn: async (delegatee: string) => {
      if (!evmAddress) throw new Error("Connect your wallet first");
      return delegateVote({
        delegator: evmAddress,
        delegatee,
        topicId,
      });
    },
    onSuccess: async (record) => {
      setDelegateeInput("");
      setErrorMsg(null);
      await invalidateAll();
      toast.add({
        title: "Delegation saved",
        description: `Delegated to ${truncateAddress(record.delegatee, 8, 6)}.`,
        type: "success",
      });
    },
    onError: (err) => {
      const msg = (err as Error)?.message || "Failed to delegate voting power";
      setErrorMsg(msg);
      toast.add({
        title: "Delegation failed",
        description: msg,
        type: "error",
      });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async () => {
      if (!evmAddress) throw new Error("Connect your wallet first");
      return revokeDelegationApi({ delegator: evmAddress, topicId });
    },
    onSuccess: async () => {
      await invalidateAll();
      toast.add({ title: "Delegation revoked", type: "info" });
    },
    onError: (err) => {
      toast.add({
        title: "Revoke failed",
        description: (err as Error)?.message || "Failed to revoke delegation",
        type: "error",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = delegateeInput.trim();
    if (!target) {
      setErrorMsg("Enter a delegate wallet address.");
      return;
    }
    if (evmAddress && target.toLowerCase() === evmAddress.toLowerCase()) {
      setErrorMsg("You cannot delegate voting power to yourself.");
      return;
    }
    setErrorMsg(null);
    delegateMutation.mutate(target);
  };

  return (
    <Card className="glass">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="size-4 text-primary" />
              Delegate Voting Power
            </CardTitle>
            <CardDescription>
              {topicId
                ? "Assign your voting power for this proposal to a trusted delegate."
                : "Assign your global voting power to a trusted community delegate."}
            </CardDescription>
          </div>
          <Badge variant="outline" className="font-mono">
            {allDelegations.length} active
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {!isSignedIn ? (
          <p className="text-sm text-muted-foreground">
            Sign in with your wallet to delegate or revoke voting power.
          </p>
        ) : (
          <>
            {myDelegation && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent/30 bg-accent/10 p-3.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-accent">
                    Currently delegated to
                  </span>
                  <code className="font-mono text-sm">
                    {truncateAddress(myDelegation.delegatee, 10, 8)}
                  </code>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={revokeMutation.isPending}
                  onClick={() => revokeMutation.mutate()}
                >
                  {revokeMutation.isPending ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <Trash2 data-icon="inline-start" />
                  )}
                  Revoke
                </Button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <FieldGroup>
                <Field data-invalid={errorMsg ? true : undefined}>
                  <FieldLabel htmlFor={`delegatee-${topicId ?? "global"}`}>
                    {myDelegation
                      ? "Change delegate address"
                      : "Delegate address"}
                  </FieldLabel>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id={`delegatee-${topicId ?? "global"}`}
                      placeholder="0x..."
                      value={delegateeInput}
                      onChange={(e) => {
                        setDelegateeInput(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      aria-invalid={errorMsg ? true : undefined}
                      className="flex-1 font-mono"
                    />
                    <Button
                      type="submit"
                      variant="hero"
                      disabled={
                        delegateMutation.isPending || !delegateeInput.trim()
                      }
                    >
                      {delegateMutation.isPending && (
                        <Spinner data-icon="inline-start" />
                      )}
                      Delegate
                    </Button>
                  </div>
                  {errorMsg && (
                    <FieldDescription className="text-destructive">
                      {errorMsg}
                    </FieldDescription>
                  )}
                </Field>
              </FieldGroup>
            </form>

            {incomingDelegators.length > 0 && (
              <>
                <Separator />
                <div className="flex flex-col gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Users className="size-3.5 text-primary" />
                    Delegated to you ({incomingDelegators.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {incomingDelegators.map((d) => (
                      <Badge key={d.id} variant="outline" className="font-mono">
                        {truncateAddress(d.delegator)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
