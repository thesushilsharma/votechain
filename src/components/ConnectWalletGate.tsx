"use client";

import { AuthButton } from "@coinbase/cdp-react/components/AuthButton";
import { Wallet } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ConnectWalletGate({
  message = "Connect your wallet to continue",
  showAuthButton = true,
}: {
  message?: string;
  showAuthButton?: boolean;
}) {
  return (
    <Card className="glass glow-primary text-center">
      <CardHeader className="items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <Wallet className="size-6 text-primary" />
        </div>
        <CardTitle>{message}</CardTitle>
        <CardDescription>
          Sign in with Coinbase Embedded Wallet to create proposals, vote, and
          comment.
        </CardDescription>
      </CardHeader>
      {showAuthButton && (
        <CardContent className="flex justify-center">
          <AuthButton />
        </CardContent>
      )}
    </Card>
  );
}
