"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Target,
  CalendarClock,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  HardDrive,
  ArrowUpRight,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import { BrandLogo } from "@/components/shared/brand-logo";
import { cn, getFollowUpDueBucket, getInitials } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/leads", label: "Leads", icon: Target },
  { href: "/follow-ups", label: "Follow-ups", icon: CalendarClock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, toggleTheme, hydrated } = useCRM();
  const [mobileOpen, setMobileOpen] = useState(false);

  const counts = useMemo(() => {
    const overdueCount = data.followUps.filter(
      (f) => getFollowUpDueBucket(f.dueDate, f.completed) === "overdue"
    ).length;
    const dueTodayCount = data.followUps.filter(
      (f) => getFollowUpDueBucket(f.dueDate, f.completed) === "today"
    ).length;
    return {
      clients: data.clients.length,
      leads: data.leads.filter(
        (l) => l.status !== "Converted" && l.status !== "Lost"
      ).length,
      followUpsAlert: overdueCount + dueTodayCount,
      hasOverdue: overdueCount > 0,
    };
  }, [data.clients.length, data.leads, data.followUps]);

  const currentNav =
    NAV_ITEMS.find((item) => pathname.startsWith(item.href)) || NAV_ITEMS[0];

  const hasDemoRecords = useMemo(
    () =>
      data.clients.some((c) => c.isDemo) ||
      data.leads.some((l) => l.isDemo) ||
      data.followUps.some((f) => f.isDemo),
    [data.clients, data.leads, data.followUps]
  );

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-[#0b1f3a] text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="focus:outline-none"
          aria-label="CLIENTORA Home"
        >
          <BrandLogo variant="dark" className="h-9" />
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="px-4 pt-4 pb-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {data.settings.businessName}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Local browser workspace
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-3" aria-label="Workspace navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const badge =
            item.href === "/clients"
              ? hydrated
                ? counts.clients
                : null
              : item.href === "/leads"
                ? hydrated
                  ? counts.leads
                  : null
                : item.href === "/follow-ups"
                  ? hydrated && counts.followUpsAlert > 0
                    ? counts.followUpsAlert
                    : null
                  : null;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-emerald-500/18 text-white ring-1 ring-emerald-400/30"
                  : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-colors",
                    active
                      ? "text-emerald-300"
                      : "text-slate-400 group-hover:text-emerald-300"
                  )}
                />
                {item.label}
              </span>
              {badge !== null && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                    item.href === "/follow-ups" && counts.hasOverdue
                      ? "bg-rose-500/25 text-rose-200"
                      : item.href === "/follow-ups"
                        ? "bg-emerald-500/25 text-emerald-200"
                        : active
                          ? "bg-emerald-500/30 text-emerald-100"
                          : "bg-white/10 text-slate-300"
                  )}
                >
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          <span>Back to Landing Page</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-emerald-300" />
        </Link>

        <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-xs font-bold text-emerald-300">
            {getInitials(data.settings.profileName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {data.settings.profileName}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {hasDemoRecords ? "Demo data active" : "Custom workspace"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--app-bg)] lg:flex">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderSidebarContent()}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#071324]/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-[#1e3a5f] dark:bg-[#0d1f38]/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden dark:border-[#1e3a5f] dark:text-slate-200 dark:hover:bg-[#142b4a]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#0b1f3a] dark:text-white">
                {currentNav.label}
              </p>
              <p className="hidden truncate text-[11px] text-slate-500 sm:block dark:text-slate-400">
                {data.settings.businessName} · Manage Clients. Grow Business.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:inline-flex dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-300">
              <HardDrive className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Stored locally in browser
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                data.settings.theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                data.settings.theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-200 dark:hover:bg-[#142b4a]"
            >
              {data.settings.theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-[#0b1f3a]" />
              )}
            </button>

            <Link
              href="/settings"
              className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-200 dark:hover:bg-[#142b4a]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0b1f3a] text-[10px] font-bold text-white dark:bg-emerald-500 dark:text-[#071324]">
                {getInitials(data.settings.profileName)}
              </span>
              <span className="max-w-[120px] truncate">
                {data.settings.profileName}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
