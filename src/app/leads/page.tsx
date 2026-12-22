import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LeadsView } from "@/components/views/leads-view";

export const metadata: Metadata = {
  title: "Leads",
  description: "Track prospects, update statuses, and convert leads into clients.",
};

export default function LeadsPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:text-slate-400">
            Loading leads...
          </div>
        }
      >
        <LeadsView />
      </Suspense>
    </AppShell>
  );
}
