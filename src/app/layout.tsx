import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import Script from "next/script";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "VoteChain — Transparent Decentralized Voting",
  description:
    "VoteChain is a decentralized application for transparent community voting, proposals, scheduling, and on-chain governance discussions.",
};

const themeInitScript = `try{var s=localStorage.getItem("color-scheme");var m=document.querySelector('meta[name="color-scheme"]');if(m){m.content=s==="dark"||s==="light"?s:"light dark";}var d=document.documentElement;d.classList.remove("light","dark");if(s==="dark"){d.classList.add("dark");}else if(s==="light"){d.classList.add("light");}else if(window.matchMedia("(prefers-color-scheme: dark)").matches){d.classList.add("dark");}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased min-h-screen flex flex-col bg-background text-foreground`}
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <Toaster>
          <Navbar />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </Toaster>
      </body>
    </html>
  );
}
