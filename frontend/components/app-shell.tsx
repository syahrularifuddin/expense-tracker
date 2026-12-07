"use client";

import { cn } from "cn";
import { LogOut, Moon, RefreshCw, Sun, Wallet } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { SyncLozenge } from "@/components/bits";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSync } from "@/lib/hooks";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/transactions", label: "Transaksi" },
  { href: "/reports", label: "Laporan" },
  { href: "/settings", label: "Pengaturan" },
] as const;

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const { start, syncing, status } = useSync();
  const pathname = usePathname();
  const user = session?.user;
  // Halaman bergantung pada sesi, waktu saat ini, dan cache query: render di klien saja
  // supaya HTML server tidak pernah berbeda dari render pertama klien.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Halo layout: sticky white bar (brand + actions) over a tab row with an
  // underlined active tab, content in a 1136px container.
  return (
    <div className="min-h-dvh pb-12">
      <header className="sticky top-0 z-40 bg-card shadow-bar">
        <div className="mx-auto flex h-14 max-w-[1184px] items-center gap-2 px-5 sm:h-16 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <span className="flex size-7 items-center justify-center rounded-[8px] bg-primary text-primary-foreground">
              <Wallet className="size-4" aria-hidden />
            </span>
            <span className="text-lg font-bold tracking-[-0.01em]">
              Expense<span className="hidden font-normal text-muted-foreground sm:inline"> Tracker</span>
            </span>
          </Link>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span className="hidden md:block">{status && <SyncLozenge status={syncing ? "syncing" : status.status} />}</span>
            <Button
              variant="outline"
              aria-label="Sinkronkan email sekarang"
              onClick={() => start.mutate()}
              disabled={syncing || status?.status === "disconnected"}
            >
              <RefreshCw className={cn(syncing && "animate-spin")} aria-hidden />
              <span className="hidden sm:inline">{syncing ? "Menyinkronkan…" : "Sync"}</span>
            </Button>
            <Button variant="ghost" size="icon" aria-label="Ganti tema terang/gelap" onClick={toggleTheme}>
              <Sun className="hidden dark:block" />
              <Moon className="dark:hidden" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Menu akun" />}>
                <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-secondary-foreground">
                  {(user?.name ?? user?.email ?? "?").charAt(0).toUpperCase()}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className="font-medium text-foreground">{user?.name ?? "Pengguna"}</div>
                    <div className="truncate font-normal">{user?.email}</div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut({ redirectTo: "/login" })}>
                  <LogOut aria-hidden />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <nav aria-label="Navigasi utama" className="border-t">
          <div className="no-scrollbar mx-auto flex h-12 max-w-[1184px] gap-6 overflow-x-auto px-5 sm:h-[52px] sm:px-6">
            {NAV.map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex shrink-0 items-center text-sm whitespace-nowrap outline-none transition-colors hover:text-[var(--loz-info-fg)] focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "font-medium text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[var(--loz-info-fg)]"
                      : "text-muted-foreground",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto mt-8 max-w-[1184px] px-5 sm:px-6">{mounted && children}</main>
    </div>
  );
}
