import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardView } from "@/components/views/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Live overview of your CLIENTORA clients, leads, and follow-ups.",
};

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardView />
    </AppShell>
  );
}
