import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { FollowUpsView } from "@/components/views/follow-ups-view";

export const metadata: Metadata = {
  title: "Follow-ups",
  description: "Schedule, complete, and track overdue and upcoming client follow-ups.",
};

export default function FollowUpsPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:text-slate-400">
            Loading follow-ups...
          </div>
        }
      >
        <FollowUpsView />
      </Suspense>
    </AppShell>
  );
}
