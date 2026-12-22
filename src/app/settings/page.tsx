import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { SettingsView } from "@/components/views/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Configure display names, light/dark theme, JSON backup export/import, and demo data reset.",
};

export default function SettingsPage() {
  return (
    <AppShell>
      <SettingsView />
    </AppShell>
  );
}
