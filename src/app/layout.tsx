import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CRMProvider } from "@/components/providers/crm-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CLIENTORA — Smart Client & Business Manager",
    template: "%s · CLIENTORA",
  },
  description:
    "Manage Clients. Grow Business. A fast, compact, browser-local CRM for managing clients, leads, follow-ups, and JSON backups with zero cloud setup.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/clientora-icon.svg", type: "image/svg+xml" },
    ],
    apple: "/brand/clientora-icon.svg",
  },
};

const themeInitScript = `
(function() {
  try {
    var raw = localStorage.getItem("clientora_crm_v1");
    if (raw) {
      var parsed = JSON.parse(raw);
      var theme = parsed && parsed.settings ? parsed.settings.theme : (parsed && parsed.data && parsed.data.settings ? parsed.data.settings.theme : "light");
      if (theme === "dark") document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full bg-[var(--app-bg)] text-[var(--text-primary)]">
        <CRMProvider>{children}</CRMProvider>
      </body>
    </html>
  );
}
