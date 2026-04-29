import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { ThemeToggle } from "../components/ThemeToggle";
import { CommandPalette } from "../components/CommandPalette";
import { StreakBadge } from "../components/StreakBadge";
import { listAllProjectsLite, getStreak } from "../lib/db";
import "./globals.css";

const sans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Stride — личный таск-трекер",
  description:
    "Собери учёбу, работу и личные проекты в одном месте. В конце дня — цифра, а не вопрос.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  let projects: Awaited<ReturnType<typeof listAllProjectsLite>> = [];
  let streak = 0;
  try {
    projects = await listAllProjectsLite();
    streak = await getStreak();
  } catch {
    // DB ещё недоступна (например, во время билда без DATABASE_URL)
  }

  return (
    <html
      lang="ru"
      data-theme="dark"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col">
        <header
          className="sticky top-0 z-40 backdrop-blur-md border-b border-[var(--line)]"
          style={{ background: "color-mix(in srgb, var(--bg) 78%, transparent)" }}
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10 h-14 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3 group">
              <span
                className="grid place-items-center w-7 h-7 rounded-md mono text-[12px] font-bold transition-all"
                style={{
                  background: "var(--accent)",
                  color: "#fff",
                  boxShadow: "0 0 0 3px var(--accent-glow)",
                }}
              >
                S
              </span>
              <span className="font-semibold text-[16px] tracking-tight">
                stride<span style={{ color: "var(--accent)" }}>.</span>
              </span>
              <span
                className="mono text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 rounded ml-1"
                style={{
                  background: "var(--surface-2)",
                  color: "var(--muted)",
                  border: "1px solid var(--line)",
                }}
              >
                v0.2
              </span>
            </Link>
            <nav
              className="flex items-center gap-2 mono text-[11px] uppercase tracking-[0.16em]"
              style={{ color: "var(--muted)" }}
            >
              <StreakBadge streak={streak} />
              <Link
                href="/"
                className="hidden md:inline-block hover:text-[var(--ink)] transition-colors px-2"
              >
                today
              </Link>
              <Link
                href="/stats"
                className="hidden md:inline-block hover:text-[var(--ink)] transition-colors px-2"
              >
                stats
              </Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--line)] mt-16">
          <div
            className="max-w-6xl mx-auto px-6 md:px-10 py-6 flex flex-wrap items-center justify-between gap-4 mono text-[10px] uppercase tracking-[0.18em]"
            style={{ color: "var(--muted)" }}
          >
            <span className="flex items-center gap-2">
              <span className="status-dot success" /> running locally · sqlite
            </span>
            <span className="flex items-center gap-3">
              <span style={{ color: "var(--muted-2)" }}>shortcuts:</span>
              <span>
                <kbd
                  style={{
                    padding: "1px 5px",
                    borderRadius: 3,
                    background: "var(--surface-2)",
                    border: "1px solid var(--line)",
                    fontFamily: "inherit",
                  }}
                >
                  ⌘K
                </kbd>{" "}
                палитра
              </span>
              <span>
                <kbd
                  style={{
                    padding: "1px 5px",
                    borderRadius: 3,
                    background: "var(--surface-2)",
                    border: "1px solid var(--line)",
                    fontFamily: "inherit",
                  }}
                >
                  N
                </kbd>{" "}
                новая задача
              </span>
            </span>
          </div>
        </footer>
        <CommandPalette projects={projects} />
      </body>
    </html>
  );
}
