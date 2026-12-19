import { Vote } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border/40 bg-card/40 py-10">
      <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 md:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
            <Vote className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold tracking-tight">
            Vote<span className="text-gradient">Chain</span>
          </span>
        </div>
        <p className="text-center text-sm text-muted-foreground">
          Empowering communities with transparent, decentralized governance.
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          Built on Base · Ethereum L2
        </p>
      </div>
    </footer>
  );
}
