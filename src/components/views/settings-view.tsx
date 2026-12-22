"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Sun,
  Moon,
  Download,
  Upload,
  RotateCcw,
  Save,
  HardDrive,
  AlertCircle,
  Check,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import {
  ConfirmDialog,
  PageHeader,
  btnDangerClass,
  btnEmeraldClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
} from "@/components/shared/ui-primitives";
import type { CRMData } from "@/types/crm";
import { cn } from "@/lib/utils";

export function SettingsView() {
  const {
    data,
    hydrated,
    updateSettings,
    exportBackup,
    parseImportJSON,
    applyImportedData,
    resetDemoData,
    notify,
  } = useCRM();

  const [draftBusinessName, setDraftBusinessName] = useState<string | null>(null);
  const [draftProfileName, setDraftProfileName] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const businessName = draftBusinessName ?? data.settings.businessName;
  const profileName = draftProfileName ?? data.settings.profileName;

  const storageKB = useMemo(() => {
    if (!hydrated) return 0;
    const bytes = new Blob([JSON.stringify(data)]).size;
    return Math.round((bytes / 1024) * 10) / 10;
  }, [data, hydrated]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<CRMData | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !profileName.trim()) {
      setProfileError("Both business display name and profile name are required.");
      return;
    }
    setProfileError(null);
    updateSettings({
      businessName: businessName.trim(),
      profileName: profileName.trim(),
    });
    setDraftBusinessName(null);
    setDraftProfileName(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const validated = parseImportJSON(text);
      if (!validated) {
        setImportError(
          "Invalid backup file. Please select a valid CLIENTORA JSON export containing clients, leads, and followUps arrays."
        );
        notify("Import failed", "error", "The selected JSON file is invalid.");
      } else {
        setPendingImport(validated);
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.onerror = () => {
      setImportError("Could not read the selected file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Customize your workspace profile, theme, JSON backups, and demo dataset."
      />

      {/* Privacy & Storage notice */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-[#0b1f3a]/15 bg-[#0b1f3a]/[0.03] p-5 dark:border-[#1e3a5f] dark:bg-[#0d1f38]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1f3a] text-emerald-300 dark:bg-[#142b4a]">
          <HardDrive className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-[#0b1f3a] dark:text-white">
            Browser-specific local storage
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            CLIENTORA saves all records directly inside this browser&apos;s{" "}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] dark:bg-[#142b4a]">
              localStorage
            </code>
            . Your data persists across refreshes and restarts, but it is{" "}
            <strong>not cloud-synchronized</strong> across devices or browsers.
            Export a JSON backup periodically to keep a portable copy.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Profile & Appearance */}
        <div className="space-y-6 lg:col-span-7">
          <section className={cn(cardClass, "p-6")}>
            <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
              Workspace Profile
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Displayed across the sidebar header and dashboard greeting.
            </p>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label htmlFor="settings-business" className={labelClass}>
                  Business Display Name
                </label>
                <input
                  id="settings-business"
                  type="text"
                  value={businessName}
                  onChange={(e) => {
                    setDraftBusinessName(e.target.value);
                    if (profileError) setProfileError(null);
                  }}
                  placeholder="e.g. Mobeen Digital Solutions"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="settings-profile" className={labelClass}>
                  Profile Display Name
                </label>
                <input
                  id="settings-profile"
                  type="text"
                  value={profileName}
                  onChange={(e) => {
                    setDraftProfileName(e.target.value);
                    if (profileError) setProfileError(null);
                  }}
                  placeholder="e.g. Mobeen Ul Islam"
                  className={inputClass}
                />
              </div>

              {profileError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {profileError}
                </p>
              )}

              <div className="pt-1">
                <button type="submit" className={btnEmeraldClass}>
                  <Save className="h-4 w-4" />
                  Save Display Profile
                </button>
              </div>
            </form>
          </section>

          <section className={cn(cardClass, "p-6")}>
            <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
              Appearance
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Choose between crisp Light Mode and navy-anchored Dark Mode.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateSettings({ theme: "light" })}
                className={cn(
                  "flex items-center justify-between rounded-xl border p-4 text-left transition-all",
                  data.settings.theme === "light"
                    ? "border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 dark:bg-emerald-950/20"
                    : "border-slate-200 hover:bg-slate-50 dark:border-[#1e3a5f] dark:hover:bg-[#142b4a]"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Sun className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                      Light Mode
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Bright neutral workspace
                    </p>
                  </div>
                </div>
                {data.settings.theme === "light" && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ theme: "dark" })}
                className={cn(
                  "flex items-center justify-between rounded-xl border p-4 text-left transition-all",
                  data.settings.theme === "dark"
                    ? "border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 dark:bg-emerald-950/30"
                    : "border-slate-200 hover:bg-slate-50 dark:border-[#1e3a5f] dark:hover:bg-[#142b4a]"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b1f3a] text-sky-300">
                    <Moon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0b1f3a] dark:text-white">
                      Dark Mode
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Deep navy low-glare UI
                    </p>
                  </div>
                </div>
                {data.settings.theme === "dark" && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-[#071324]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* Right column: Storage, Backup, Reset */}
        <div className="space-y-6 lg:col-span-5">
          <section className={cn(cardClass, "p-6")}>
            <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
              Saved Data Overview
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Current footprint inside localStorage
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: "Clients", value: data.clients.length },
                { label: "Leads", value: data.leads.length },
                { label: "Follow-ups", value: data.followUps.length },
                { label: "Storage Used", value: `${storageKB} KB` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-slate-50 px-3.5 py-3 dark:bg-[#071324]"
                >
                  <p className="text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
                    {stat.label}
                  </p>
                  <p className="tabular-nums mt-0.5 text-xl font-extrabold text-[#0b1f3a] dark:text-white">
                    {hydrated ? stat.value : "—"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className={cn(cardClass, "p-6")}>
            <h2 className="text-base font-bold text-[#0b1f3a] dark:text-white">
              JSON Backup &amp; Restore
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Export all records as a JSON file or restore from a previous
              CLIENTORA backup.
            </p>

            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => exportBackup()}
                className={btnEmeraldClass}
              >
                <Download className="h-4 w-4" />
                Export Records as JSON
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Import JSON backup file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={btnSecondaryClass}
              >
                <Upload className="h-4 w-4" />
                Import JSON Backup
              </button>

              {importError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}
            </div>
          </section>

          <section
            className={cn(
              cardClass,
              "border-rose-200/80 p-6 dark:border-rose-900/60"
            )}
          >
            <h2 className="text-base font-bold text-rose-700 dark:text-rose-400">
              Reset Demo Data
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Restores the original sample clients, leads, follow-ups, and
              activity log. Custom changes will be replaced. Your current theme
              preference will be kept.
            </p>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className={cn(btnDangerClass, "mt-4 w-full sm:w-auto")}
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          </section>
        </div>
      </div>

      {/* Confirm Import Dialog */}
      <ConfirmDialog
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        onConfirm={() => {
          if (pendingImport) {
            applyImportedData(pendingImport);
            setDraftBusinessName(null);
            setDraftProfileName(null);
          }
        }}
        title="Restore JSON backup?"
        description={
          pendingImport
            ? `This will replace your current local workspace with ${pendingImport.clients.length} clients, ${pendingImport.leads.length} leads, and ${pendingImport.followUps.length} follow-ups from the selected backup.`
            : ""
        }
        confirmLabel="Restore Backup"
        variant="primary"
      />

      {/* Confirm Reset Dialog */}
      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setDraftBusinessName(null);
          setDraftProfileName(null);
        }}
        title="Reset all data to demo defaults?"
        description="Your current clients, leads, follow-ups, and custom business name will be replaced with the original CLIENTORA sample dataset. Export a JSON backup first if you want to keep your changes."
        confirmLabel="Reset Demo Data"
      />
    </div>
  );
}
