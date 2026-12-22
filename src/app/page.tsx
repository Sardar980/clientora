import type { Metadata } from "next";
import { LandingView } from "@/components/views/landing-view";

export const metadata: Metadata = {
  title: "CLIENTORA — Smart Client & Business Manager",
  description:
    "Manage Clients. Grow Business. Organize clients, convert leads without losing notes, and track follow-ups in a fast, private browser-local CRM.",
};

export default function HomePage() {
  return <LandingView />;
}
