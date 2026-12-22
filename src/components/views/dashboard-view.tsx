"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Target,
  Sparkles,
  CheckCircle2,
  CalendarClock,
  Plus,
  ArrowRight,
  Circle,
  Check,
  Repeat2,
  Clock,
  FileJson,
  HardDrive,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import {
  DueBucketBadge,
  PriorityBadge,
  SampleBadge,
  cardClass,
} from "@/components/shared/ui-primitives";
import { LEAD_STATUSES, type LeadStatus } from "@/types/crm";
import {
  cn,
  formatCurrency,
  formatRelativeDue,
  formatRelativeTime,
  formatShortDate,
  getFollowUpDueBucket,
} from "@/lib/utils";

const STATUS_BAR_COLORS: Record<LeadStatus, string> = {
  New: "bg-sky-500",
  Contacted: "bg-[#1e3a5f] dark:bg-slate-400",
  Interested: "bg-amber-500",
  Converted: "bg-emerald-500",
  Lost: "bg-rose-400",
};

export function DashboardView() {
  const { data, hydrated, toggleFollowUpComplete } = useCRM();

  const metrics = useMemo(() => {
    const totalClients = data.clients.length;
    const activeClients = data.clients.filter((c) => c.status === "Active").length;
    const completedProjects = data.clients.filter(
      (c) => c.status === "Completed"
    ).length;

    const totalLeads = data.leads.length;
    const newLeads = data.leads.filter((l) => l.status === "New").length;
    const openPipelineValue = data.leads
      .filter((l) => l.status !== "Lost" && l.status !== "Converted")
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);

    const overdueFollowUps = data.followUps.filter(
      (f) => getFollowUpDueBucket(f.dueDate, f.completed) === "overdue"
    );
    const upcomingFollowUps = data.followUps.filter((f) => {
      const bucket = getFollowUpDueBucket(f.dueDate, f.completed);
      return bucket === "today" || bucket === "upcoming";
    });

    const pipeline = LEAD_STATUSES.map((status) => {
      const matching = data.leads.filter((l) => l.status === status);
      return {
        status,
        count: matching.length,
        value: matching.reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0),
        pct: totalLeads > 0 ? Math.round((matching.length / totalLeads) * 100) : 0,
      };
    });

    const priorityQueue = [...overdueFollowUps, ...upcomingFollowUps]
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);

    const hasDemo =
      data.clients.some((c) => c.isDemo) ||
      data.leads.some((l) => l.isDemo) ||
      data.followUps.some((f) => f.isDemo);

    return {
      totalClients,
      activeClients,
      completedProjects,
      totalLeads,
      newLeads,
      openPipelineValue,
      overdueCount: overdueFollowUps.length,
      upcomingCount: upcomingFollowUps.length,
      pipeline,
      priorityQueue,
      hasDemo,
    };
  }, [data.clients, data.leads, data.followUps]);

  const kpiCards = [
    {
      label: "Total Clients",
      value: metrics.totalClients,
      sub: `${metrics.activeClients} currently active`,
      icon: Users,
      href: "/clients",
      tone: "navy" as const,
    },
    {
      label: "Active Clients",
      value: metrics.activeClients,
      sub:
        metrics.totalClients > 0
          ? `${Math.round((metrics.activeClients / metrics.totalClients) * 100)}% of portfolio`
          : "Add your first client",
      icon: UserCheck,
      href: "/clients?status=Active",
      tone: "emerald" as const,
    },
    {
      label: "Total Leads",
      value: metrics.totalLeads,
      sub: `${formatCurrency(metrics.openPipelineValue)} active pipeline`,
      icon: Target,
      href: "/leads",
      tone: "navy" as const,
    },
    {
      label: "New Leads",
      value: metrics.newLeads,
      sub: "Awaiting first outreach",
      icon: Sparkles,
      href: "/leads?status=New",
      tone: "sky" as const,
    },
    {
      label: "Completed Projects",
      value: metrics.completedProjects,
      sub: "Clients marked Completed",
      icon: CheckCircle2,
      href: "/clients?status=Completed",
      tone: "emerald" as const,
    },
    {
      label: "Upcoming Follow-ups",
      value: metrics.upcomingCount,
      sub:
        metrics.overdueCount > 0
          ? `${metrics.overdueCount} overdue need attention`
          : "All caught up on overdue",
      icon: CalendarClock,
      href: "/follow-ups",
      tone: metrics.overdueCount > 0 ? ("rose" as const) : ("navy" as const),
    },
  ];

  const toneIconStyles = {
    navy: "bg-[#0b1f3a]/8 text-[#0b1f3a] dark:bg-[#142b4a] dark:text-sky-200",
    emerald:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    sky: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    rose: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  };

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0b1f3a] px-6 py-6 text-white sm:px-8 sm:py-7 dark:border dark:border-[#1e3a5f]">
        <img
          src="/illustrations/dashboard-accent.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 hidden h-full w-auto opacity-90 sm:block"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
              {data.settings.businessName}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-[28px]">
              Welcome back, {data.settings.profileName}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Live summary computed directly from your locally saved clients,
              leads, and follow-ups.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/clients?new=1"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#071324] transition-colors hover:bg-emerald-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Client
            </Link>
            <Link
              href="/leads?new=1"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Lead
            </Link>
            <Link
              href="/follow-ups?new=1"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Plus className="h-3.5 w-3.5" />
              Follow-up
            </Link>
          </div>
        </div>
      </section>

      {hydrated && metrics.hasDemo && (
        <div className="flex flex-col items-start justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 sm:flex-row sm:items-center dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <SampleBadge />
            <span>
              Sample records are pre-loaded so you can explore right away. Edit
              or delete them freely, or reset in Settings.
            </span>
          </div>
          <Link
            href="/settings"
            className="shrink-0 font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300"
          >
            Manage data
          </Link>
        </div>
      )}

      {/* 6 KPI Cards */}
      <section
        aria-label="Key metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={cn(
                cardClass,
                "group flex items-start justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-300/80 hover:shadow-md dark:hover:border-emerald-500/40"
              )}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {card.label}
                </p>
                <p className="tabular-nums mt-2 text-3xl font-extrabold text-[#0b1f3a] dark:text-white">
                  {hydrated ? card.value : "—"}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs",
                    card.tone === "rose"
                      ? "font-semibold text-rose-600 dark:text-rose-400"
                      : "text-slate-500 dark:text-slate-400"
                  )}
                >
                  {hydrated ? card.sub : "Loading..."}
                </p>
              </div>
              <div
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                  toneIconStyles[card.tone]
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Main 2-column content */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Lead Pipeline Breakdown */}
          <section className={cn(cardClass, "p-6")}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                  Lead Pipeline Overview
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Distribution of {metrics.totalLeads} total leads by status
                </p>
              </div>
              <Link
                href="/leads"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Open Leads
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {metrics.totalLeads === 0 ? (
              <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 dark:bg-[#071324] dark:text-slate-400">
                No leads yet. Add a lead to track pipeline conversion.
              </p>
            ) : (
              <div className="space-y-3.5">
                {metrics.pipeline.map((row) => (
                  <div key={row.status}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {row.status}
                      </span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        <strong className="text-[#0b1f3a] dark:text-white">
                          {row.count}
                        </strong>{" "}
                        ({row.pct}%) · {formatCurrency(row.value)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#142b4a]">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          STATUS_BAR_COLORS[row.status]
                        )}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Priority Follow-ups */}
          <section className={cn(cardClass, "p-6")}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                  Upcoming &amp; Overdue Follow-ups
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Check items off directly as you complete outreach
                </p>
              </div>
              <Link
                href="/follow-ups"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {metrics.priorityQueue.length === 0 ? (
              <div className="rounded-xl bg-slate-50 px-4 py-8 text-center dark:bg-[#071324]">
                <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500" />
                <p className="mt-2 text-sm font-semibold text-[#0b1f3a] dark:text-white">
                  You&apos;re all caught up
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  No pending follow-ups right now.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#1e3a5f]">
                {metrics.priorityQueue.map((item) => {
                  const bucket = getFollowUpDueBucket(
                    item.dueDate,
                    item.completed
                  );
                  return (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 py-3.5 first:pt-1 last:pb-1"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFollowUpComplete(item.id)}
                        aria-label={`Mark "${item.title}" as completed`}
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-300 text-transparent transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-600 dark:hover:border-emerald-400 dark:hover:bg-emerald-950/60"
                      >
                        <Check className="h-3 w-3" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#0b1f3a] dark:text-white">
                            {item.title}
                          </p>
                          <DueBucketBadge bucket={bucket} />
                          <PriorityBadge priority={item.priority} />
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.contactName} · {item.type}
                        </p>
                        <p
                          className={cn(
                            "mt-1 text-xs font-medium",
                            bucket === "overdue"
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-500 dark:text-slate-400"
                          )}
                        >
                          {formatShortDate(item.dueDate)} —{" "}
                          {formatRelativeDue(item.dueDate, item.completed)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-5">
          {/* Recent Activity */}
          <section className={cn(cardClass, "p-6")}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
                  Recent Activity
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Latest actions inside your workspace
                </p>
              </div>
              <Clock className="h-4 w-4 text-slate-400" />
            </div>

            {data.activities.length === 0 ? (
              <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 dark:bg-[#071324] dark:text-slate-400">
                Activity will appear here as you manage records.
              </p>
            ) : (
              <ol className="space-y-4">
                {data.activities.slice(0, 7).map((act) => {
                  const Icon =
                    act.type === "lead_converted"
                      ? Repeat2
                      : act.type === "followup_completed"
                        ? CheckCircle2
                        : act.type === "data_imported"
                          ? FileJson
                          : act.type.startsWith("client")
                            ? Users
                            : act.type.startsWith("lead")
                              ? Target
                              : Circle;
                  return (
                    <li key={act.id} className="flex items-start gap-3">
                      <div
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          act.type === "lead_converted" ||
                            act.type === "followup_completed"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-slate-100 text-[#0b1f3a] dark:bg-[#142b4a] dark:text-slate-200"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-[#0b1f3a] dark:text-white">
                            {act.title}
                          </p>
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {hydrated ? formatRelativeTime(act.timestamp) : ""}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {act.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Local storage transparency card */}
          <section className={cn(cardClass, "p-5")}>
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#0b1f3a] dark:bg-[#142b4a] dark:text-emerald-300">
                <HardDrive className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                  Browser-local storage
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Records persist across refreshes inside this browser only—they
                  are not synced to the cloud. Export a JSON backup from
                  Settings regularly.
                </p>
                <Link
                  href="/settings"
                  className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Open Backup &amp; Settings
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
