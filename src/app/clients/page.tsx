import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ClientsView } from "@/components/views/clients-view";

export const metadata: Metadata = {
  title: "Clients",
  description: "Add, view, edit, search, and filter your CLIENTORA client records.",
};

export default function ClientsPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:text-slate-400">
            Loading clients...
          </div>
        }
      >
        <ClientsView />
      </Suspense>
    </AppShell>
  );
}
