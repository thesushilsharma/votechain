"use client";

import { cn } from "cn";
import { Menu, Vote, Wallet, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Proposals", href: "/proposals" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Activity", href: "/activity" },
  { label: "Create", href: "/proposals/create" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/proposals") {
    return (
      pathname === "/proposals" ||
      (pathname.startsWith("/proposals/") && pathname !== "/proposals/create")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/40">
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent transition-transform duration-200 group-hover:scale-105">
            <Vote className="size-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Vote<span className="text-gradient">Chain</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Button
                key={link.href}
                variant="ghost"
                size="sm"
                render={<Link href={link.href} />}
                nativeButton={false}
                className={cn(
                  active
                    ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
              </Button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <Button
            variant="hero"
            size="sm"
            render={<Link href="/coinbase" />}
            nativeButton={false}
          >
            <Wallet data-icon="inline-start" />
            Wallet
          </Button>
        </div>

        <div className="flex md:hidden items-center gap-1.5">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border/40 bg-card/95 backdrop-blur-xl">
          <div className="container mx-auto flex flex-col gap-1 p-4">
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Button
                  key={link.href}
                  variant="ghost"
                  render={<Link href={link.href} />}
                  nativeButton={false}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "justify-start",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Button>
              );
            })}
            <Button
              variant="hero"
              render={<Link href="/coinbase" />}
              nativeButton={false}
              onClick={() => setMobileOpen(false)}
              className="mt-2"
            >
              <Wallet data-icon="inline-start" />
              Open Wallet
            </Button>
            <Button
              variant="outline"
              render={<Link href="/wallet-demo" />}
              nativeButton={false}
              onClick={() => setMobileOpen(false)}
            >
              Wallet Demo
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
