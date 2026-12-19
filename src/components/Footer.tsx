import { Vote } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border/40 bg-card/40 py-10">
      <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 md:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
            <Vote className="size-4 text-primary-foreground" />
          </div>
          <span className="font-bold tracking-tight">
            Vote<span className="text-gradient">Chain</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
          <Link href="/proposals" className="hover:text-foreground">
            Proposals
          </Link>
          <Link href="/dashboard" className="hover:text-foreground">
            Dashboard
          </Link>
          <Link href="/leaderboard" className="hover:text-foreground">
            Leaderboard
          </Link>
          <Link href="/activity" className="hover:text-foreground">
            Activity
          </Link>
          <Link href="/wallet-demo" className="hover:text-foreground">
            Wallet Demo
          </Link>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          Built on Base · Ethereum L2
        </p>
      </div>
    </footer>
  );
}
