"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredScheme(): "light" | "dark" | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyScheme(stored: "light" | "dark" | null) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  );
  if (meta) {
    meta.content = stored ?? "light dark";
  }
  const effective = stored ?? getSystemScheme();
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  if (stored) {
    root.classList.add(stored);
  } else if (effective === "dark") {
    root.classList.add("dark");
  }
}

export function ThemeToggle() {
  const [rendered, setRendered] = useState<"light" | "dark">("light");

  useEffect(() => {
    const sync = () => {
      const stored = getStoredScheme();
      applyScheme(stored);
      setRendered(stored ?? getSystemScheme());
    };

    sync();

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = () => {
      if (!getStoredScheme()) {
        sync();
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        sync();
      }
    };

    mq.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      mq.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggle = () => {
    const system = getSystemScheme();
    const current = getStoredScheme() ?? system;
    const target: "light" | "dark" = current === "dark" ? "light" : "dark";
    const nextStored = target === system ? null : target;

    try {
      if (nextStored) {
        localStorage.setItem(STORAGE_KEY, nextStored);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage may be unavailable; still apply in memory.
    }

    applyScheme(nextStored);
    setRendered(target);
  };

  const label =
    rendered === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-9 w-9 relative"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  );
}
