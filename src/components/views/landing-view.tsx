"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Users,
  Target,
  CalendarCheck2,
  BarChart3,
  ShieldCheck,
  Repeat2,
  ChevronDown,
  Sun,
  Moon,
  HardDrive,
  FileJson,
  Menu,
  X,
  CheckCircle2,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import { BrandLogo } from "@/components/shared/brand-logo";
import { btnEmeraldClass, btnPrimaryClass, btnSecondaryClass } from "@/components/shared/ui-primitives";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Users,
    title: "Structured Client Directory",
    description:
      "Store contact details, company profiles, business types, account statuses, and rich meeting notes in one searchable view.",
  },
  {
    icon: Target,
    title: "Visual Lead Pipeline",
    description:
      "Track prospects across New, Contacted, Interested, Converted, and Lost stages with source tracking and estimated deal values.",
  },
  {
    icon: Repeat2,
    title: "Lossless Lead Conversion",
    description:
      "Convert qualified leads into full clients in one click while keeping contact info, deal value, source, and notes intact.",
  },
  {
    icon: CalendarCheck2,
    title: "Clear Follow-up Schedule",
    description:
      "See overdue, due-today, upcoming, and completed tasks at a glance with priority tags and instant completion toggles.",
  },
  {
    icon: BarChart3,
    title: "Live Business Metrics",
    description:
      "Every dashboard count, pipeline bar, and activity log updates immediately from your actual saved records.",
  },
  {
    icon: FileJson,
    title: "Portable JSON Backups",
    description:
      "Export your entire workspace to JSON anytime, validate and restore backups safely, or reset the sample dataset whenever needed.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Open your workspace instantly",
    description:
      "Launch straight into CLIENTORA with pre-loaded realistic sample clients, leads, and follow-ups—no signup wall or cloud setup.",
  },
  {
    number: "02",
    title: "Manage leads & convert with context",
    description:
      "Capture new inquiries, update lead stages as conversations progress, and convert wins directly into active client records without retyping.",
  },
  {
    number: "03",
    title: "Stay on top of follow-ups & back up locally",
    description:
      "Check overdue and upcoming dates every morning, mark completed actions, and download a clean JSON backup whenever you want an archive.",
  },
];

const FAQS = [
  {
    question: "Where is my CRM data stored?",
    answer:
      "All clients, leads, follow-ups, activity logs, and settings are stored directly inside your browser using localStorage. Data is browser-specific and device-specific—it is not synchronized to any cloud server.",
  },
  {
    question: "Does CLIENTORA send real email or phone reminders?",
    answer:
      "No. CLIENTORA tracks follow-up due dates, priorities, and completion statuses inside the web app only. It does not send emails, SMS messages, or push notifications.",
  },
  {
    question: "What happens when I convert a lead into a client?",
    answer:
      "Converting a lead creates a new client record carrying over the full name, company, email, phone, source, estimated deal value, and notes. The lead is marked as Converted and linked follow-ups automatically transfer to the new client.",
  },
  {
    question: "Can I transfer my data to another browser or computer?",
    answer:
      "Yes. Open Settings and click Export JSON Backup to download a structured backup file. You can import that file on another browser or device using Import JSON Backup, with automatic schema validation before overwriting.",
  },
  {
    question: "Can I remove or restore the sample demo data?",
    answer:
      "Every pre-loaded record is clearly labeled with a Sample badge so you can edit or delete it freely. Whenever you want a fresh start, visit Settings and choose Reset Demo Data.",
  },
];

export function LandingView() {
  const { data, toggleTheme } = useCRM();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#071324] dark:text-slate-100">
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-[#1e3a5f] dark:bg-[#071324]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center focus:outline-none">
            <BrandLogo variant="auto" className="h-9 sm:h-10" />
          </Link>

          <nav
            className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex dark:text-slate-300"
            aria-label="Primary"
          >
            <a
              href="#features"
              className="transition-colors hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              How It Works
            </a>
            <a
              href="#faq"
              className="transition-colors hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                data.settings.theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:text-slate-200 dark:hover:bg-[#142b4a]"
            >
              {data.settings.theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-[#0b1f3a]" />
              )}
            </button>

            <Link
              href="/dashboard"
              className={cn(btnPrimaryClass, "hidden sm:inline-flex")}
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden dark:border-[#1e3a5f] dark:text-slate-200"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-[#1e3a5f] dark:bg-[#0d1f38]">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-slate-700 dark:text-slate-200"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-slate-700 dark:text-slate-200"
              >
                How It Works
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-slate-700 dark:text-slate-200"
              >
                FAQ
              </a>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(btnPrimaryClass, "mt-2 w-full")}
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50/90 via-white to-white py-14 sm:py-20 lg:py-24 dark:from-[#0a1a30] dark:via-[#071324] dark:to-[#071324]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
                Smart Client &amp; Business Manager
              </p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0b1f3a] sm:text-5xl lg:leading-[1.1] dark:text-white">
                Clarity for every client, lead, and follow-up.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                CLIENTORA is a focused, responsive CRM designed for small teams
                and independent businesses. Organize relationships, convert
                leads without losing notes, and track every follow-up right in
                your browser.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/dashboard"
                  className={cn(btnEmeraldClass, "px-6 py-3 text-sm")}
                >
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/clients"
                  className={cn(btnSecondaryClass, "px-6 py-3 text-sm")}
                >
                  Explore Clients
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Ready-to-use demo data
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Local browser storage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  No account required
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl lg:max-w-none">
                <img
                  src="/illustrations/hero-crm.svg"
                  alt="CLIENTORA CRM dashboard workspace showing client directory, lead growth chart, and follow-up checklist"
                  width={680}
                  height={490}
                  className="h-auto w-full rounded-3xl border border-slate-200/80 shadow-[0_24px_55px_-20px_rgba(11,31,58,0.22)] dark:border-[#1e3a5f]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Focused capability strip */}
        <section className="border-y border-slate-200/80 bg-slate-50/70 dark:border-[#1e3a5f] dark:bg-[#0b1b32]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { label: "Core Workspace", value: "6 Focused Pages" },
              { label: "Data Persistence", value: "Browser Local" },
              { label: "Lead Conversion", value: "1-Click Transfer" },
              { label: "Portability", value: "JSON Export/Import" },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {item.label}
                </p>
                <p className="text-lg font-extrabold text-[#0b1f3a] dark:text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features section */}
        <section id="features" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
                Features
              </p>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0b1f3a] sm:text-4xl dark:text-white">
                Everything you need to run client relationships cleanly.
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                No bloated menus or confusing setup. Every screen is built for
                daily sales, onboarding, and follow-up work.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="group rounded-2xl border border-slate-200/90 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-300/80 hover:shadow-md dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:hover:border-emerald-500/40"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b1f3a] text-emerald-300 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:bg-[#142b4a] dark:text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#0b1f3a] dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works section */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-slate-200/80 bg-slate-50/70 py-20 sm:py-24 dark:border-[#1e3a5f] dark:bg-[#0b1b32]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
                How It Works
              </p>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0b1f3a] sm:text-4xl dark:text-white">
                From first inquiry to retained client in three steps.
              </h2>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-3">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-slate-200/90 bg-white p-7 dark:border-[#1e3a5f] dark:bg-[#0d1f38]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 font-mono text-sm font-extrabold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                    {step.number}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-[#0b1f3a] dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action banner */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-[#0b1f3a] px-6 py-12 sm:px-12 sm:py-16 dark:border dark:border-[#1e3a5f]">
              <img
                src="/illustrations/cta-pattern.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-full w-auto opacity-85"
              />
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Ready to organize your clients and grow faster?
                </h2>
                <p className="mt-3 text-base text-slate-300">
                  Step into your pre-loaded workspace, customize your business
                  name, and start managing leads and follow-ups immediately.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/dashboard"
                    className={cn(btnEmeraldClass, "px-6 py-3")}
                  >
                    Launch CLIENTORA
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/leads"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    View Lead Pipeline
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ section */}
        <section id="faq" className="scroll-mt-20 pb-20 sm:pb-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
                FAQ
              </p>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0b1f3a] sm:text-4xl dark:text-white">
                Common questions
              </h2>
            </div>

            <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-[#1e3a5f] dark:border-[#1e3a5f] dark:bg-[#0d1f38]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50/70 dark:hover:bg-[#142b4a]/60"
                    >
                      <span className="text-sm font-bold text-[#0b1f3a] sm:text-base dark:text-white">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-5 w-5 shrink-0 text-slate-400 transition-transform",
                          isOpen && "rotate-180 text-emerald-600 dark:text-emerald-400"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 dark:border-[#1e3a5f] dark:bg-[#071324]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div>
            <BrandLogo variant="auto" className="h-9" />
            <p className="mt-2.5 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Manage Clients. Grow Business. All records are saved locally in
              your browser storage and are not cloud-synchronized.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link
              href="/dashboard"
              className="hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              Dashboard
            </Link>
            <Link
              href="/clients"
              className="hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              Clients
            </Link>
            <Link
              href="/leads"
              className="hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              Leads
            </Link>
            <Link
              href="/follow-ups"
              className="hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              Follow-ups
            </Link>
            <Link
              href="/settings"
              className="hover:text-[#0b1f3a] dark:hover:text-emerald-300"
            >
              Settings
            </Link>
          </div>
        </div>
        <div className="border-t border-slate-200/80 py-4 text-center text-xs text-slate-500 dark:border-[#1e3a5f] dark:text-slate-400">
          © 2026 CLIENTORA · Smart Client &amp; Business Manager
        </div>
      </footer>
    </div>
  );
}
