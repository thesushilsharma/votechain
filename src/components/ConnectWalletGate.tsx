"use client";

import { AuthButton } from "@coinbase/cdp-react/components/AuthButton";
import { Wallet } from "lucide-react";

export function ConnectWalletGate({
  message = "Connect your wallet to continue",
  showAuthButton = true,
}: {
  message?: string;
  showAuthButton?: boolean;
}) {
  return (
    <div className="glass rounded-xl p-6 text-center space-y-3 glow-primary">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <Wallet className="h-6 w-6 text-primary" />
      </div>
      <p className="text-sm font-medium text-foreground">{message}</p>
      <p className="text-xs text-muted-foreground">
        Sign in with Coinbase Embedded Wallet to create topics, vote, and
        comment.
      </p>
      {showAuthButton && (
        <div className="flex justify-center pt-1">
          <AuthButton />
        </div>
      )}
    </div>
  );
}
