"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import type {
  ActivityItem,
  ActivityType,
  CRMData,
  Client,
  ClientStatus,
  FollowUp,
  Lead,
  LeadStatus,
  WorkspaceSettings,
} from "@/types/crm";
import { EMPTY_CRM_DATA, createDemoData } from "@/lib/demo-data";
import {
  downloadJSONBackup,
  loadCRMData,
  saveCRMData,
  validateCRMData,
} from "@/lib/storage";
import { generateId } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export type ClientInput = Omit<
  Client,
  "id" | "createdAt" | "updatedAt" | "isDemo" | "sourceLeadId"
>;

export type LeadInput = Omit<
  Lead,
  "id" | "createdAt" | "updatedAt" | "isDemo" | "convertedClientId"
>;

export type FollowUpInput = Omit<
  FollowUp,
  "id" | "createdAt" | "updatedAt" | "isDemo" | "completed" | "completedAt"
>;

interface CRMContextValue {
  data: CRMData;
  hydrated: boolean;
  notify: (title: string, variant?: ToastVariant, description?: string) => void;
  addClient: (input: ClientInput) => Client;
  updateClient: (id: string, input: Partial<ClientInput>) => void;
  deleteClient: (id: string) => void;
  addLead: (input: LeadInput) => Lead;
  updateLead: (id: string, input: Partial<LeadInput>) => void;
  updateLeadStatus: (id: string, status: LeadStatus) => void;
  deleteLead: (id: string) => void;
  convertLeadToClient: (
    leadId: string,
    options: { businessType: string; status: ClientStatus }
  ) => Client | null;
  addFollowUp: (input: FollowUpInput) => FollowUp;
  updateFollowUp: (id: string, input: Partial<FollowUpInput>) => void;
  toggleFollowUpComplete: (id: string) => void;
  deleteFollowUp: (id: string) => void;
  updateSettings: (settings: Partial<WorkspaceSettings>) => void;
  toggleTheme: () => void;
  exportBackup: () => string;
  parseImportJSON: (text: string) => CRMData | null;
  applyImportedData: (imported: CRMData) => void;
  resetDemoData: () => void;
}

const CRMContext = createContext<CRMContextValue | null>(null);

function makeActivity(
  type: ActivityType,
  title: string,
  description: string
): ActivityItem {
  return {
    id: generateId("act"),
    type,
    title,
    description,
    timestamp: new Date().toISOString(),
  };
}

export function CRMProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CRMData>(EMPTY_CRM_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const loaded = loadCRMData();
    queueMicrotask(() => {
      setData(loaded);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const saved = saveCRMData(data);
    if (!saved) {
      queueMicrotask(() => {
        setToasts((prev) => [
          ...prev.slice(-2),
          {
            id: generateId("toast"),
            title: "Storage limit reached",
            description:
              "Unable to save changes to browser storage. Export a JSON backup and clear old entries.",
            variant: "error",
          },
        ]);
      });
    }
  }, [data, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (data.settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [data.settings.theme, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, variant: ToastVariant = "success", description?: string) => {
      const id = generateId("toast");
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const addClient = useCallback(
    (input: ClientInput): Client => {
      const now = new Date().toISOString();
      const newClient: Client = {
        ...input,
        id: generateId("cli"),
        createdAt: now,
        updatedAt: now,
        isDemo: false,
      };
      setData((prev) => ({
        ...prev,
        clients: [newClient, ...prev.clients],
        activities: [
          makeActivity(
            "client_added",
            "Client added",
            `${newClient.fullName} (${newClient.companyName || "Individual"})`
          ),
          ...prev.activities,
        ].slice(0, 40),
        lastUpdated: now,
      }));
      notify("Client added", "success", `${newClient.fullName} saved to Clients.`);
      return newClient;
    },
    [notify]
  );

  const updateClient = useCallback(
    (id: string, input: Partial<ClientInput>) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.clients.find((c) => c.id === id);
        if (!target) return prev;
        const updated = prev.clients.map((c) =>
          c.id === id ? { ...c, ...input, isDemo: false, updatedAt: now } : c
        );
        return {
          ...prev,
          clients: updated,
          activities: [
            makeActivity(
              "client_updated",
              "Client updated",
              `${input.fullName || target.fullName} (${input.companyName || target.companyName || "Individual"})`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Client updated", "success", "Changes saved locally.");
    },
    [notify]
  );

  const deleteClient = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.clients.find((c) => c.id === id);
        if (!target) return prev;
        return {
          ...prev,
          clients: prev.clients.filter((c) => c.id !== id),
          activities: [
            makeActivity(
              "client_deleted",
              "Client deleted",
              `${target.fullName} (${target.companyName || "Individual"})`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Client deleted", "info", "Record removed from your workspace.");
    },
    [notify]
  );

  const addLead = useCallback(
    (input: LeadInput): Lead => {
      const now = new Date().toISOString();
      const newLead: Lead = {
        ...input,
        id: generateId("lead"),
        createdAt: now,
        updatedAt: now,
        isDemo: false,
      };
      setData((prev) => ({
        ...prev,
        leads: [newLead, ...prev.leads],
        activities: [
          makeActivity(
            "lead_added",
            "Lead added",
            `${newLead.fullName} (${newLead.companyName || newLead.source})`
          ),
          ...prev.activities,
        ].slice(0, 40),
        lastUpdated: now,
      }));
      notify("Lead added", "success", `${newLead.fullName} added to pipeline.`);
      return newLead;
    },
    [notify]
  );

  const updateLead = useCallback(
    (id: string, input: Partial<LeadInput>) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.leads.find((l) => l.id === id);
        if (!target) return prev;
        return {
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === id ? { ...l, ...input, isDemo: false, updatedAt: now } : l
          ),
          activities: [
            makeActivity(
              "lead_updated",
              "Lead updated",
              `${input.fullName || target.fullName} (${input.companyName || target.companyName || target.source})`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Lead updated", "success", "Changes saved locally.");
    },
    [notify]
  );

  const updateLeadStatus = useCallback(
    (id: string, status: LeadStatus) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.leads.find((l) => l.id === id);
        if (!target || target.status === status) return prev;
        return {
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === id ? { ...l, status, updatedAt: now } : l
          ),
          activities: [
            makeActivity(
              "lead_status_changed",
              `Lead moved to ${status}`,
              `${target.fullName} (${target.companyName || target.source})`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Status updated", "success", `Lead marked as ${status}.`);
    },
    [notify]
  );

  const deleteLead = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.leads.find((l) => l.id === id);
        if (!target) return prev;
        return {
          ...prev,
          leads: prev.leads.filter((l) => l.id !== id),
          activities: [
            makeActivity(
              "lead_deleted",
              "Lead deleted",
              `${target.fullName} (${target.companyName || target.source})`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Lead deleted", "info", "Lead removed from your pipeline.");
    },
    [notify]
  );

  const convertLeadToClient = useCallback(
    (
      leadId: string,
      options: { businessType: string; status: ClientStatus }
    ): Client | null => {
      const lead = data.leads.find((l) => l.id === leadId);
      if (!lead) {
        notify("Conversion failed", "error", "Could not locate that lead.");
        return null;
      }
      if (lead.convertedClientId) {
        const existing = data.clients.find((c) => c.id === lead.convertedClientId);
        if (existing) {
          notify(
            "Already converted",
            "info",
            `${lead.fullName} is already linked to ${existing.companyName || existing.fullName}.`
          );
          return existing;
        }
      }

      const now = new Date().toISOString();
      const dealNote = lead.estimatedValue > 0 ? `$${lead.estimatedValue.toLocaleString()}` : "Not specified";
      const preservedNotes = [
        lead.notes.trim(),
        `--- Converted from Lead ---\nSource: ${lead.source}\nEstimated Deal Value: ${dealNote}\nConverted on: ${new Date().toLocaleDateString("en-US")}`,
      ]
        .filter(Boolean)
        .join("\n\n");

      const newClient: Client = {
        id: generateId("cli"),
        fullName: lead.fullName,
        companyName: lead.companyName,
        email: lead.email,
        phone: lead.phone,
        businessType: options.businessType || "Consulting",
        status: options.status,
        notes: preservedNotes,
        sourceLeadId: lead.id,
        createdAt: now,
        updatedAt: now,
        isDemo: false,
      };

      setData((prev) => ({
        ...prev,
        clients: [newClient, ...prev.clients],
        leads: prev.leads.map((l) =>
          l.id === leadId
            ? {
                ...l,
                status: "Converted",
                convertedClientId: newClient.id,
                updatedAt: now,
              }
            : l
        ),
        followUps: prev.followUps.map((f) =>
          f.relatedType === "lead" && f.relatedId === leadId
            ? {
                ...f,
                relatedType: "client",
                relatedId: newClient.id,
                updatedAt: now,
              }
            : f
        ),
        activities: [
          makeActivity(
            "lead_converted",
            "Lead converted to client",
            `${lead.fullName} (${lead.companyName || "Individual"}) · Notes preserved`
          ),
          ...prev.activities,
        ].slice(0, 40),
        lastUpdated: now,
      }));

      notify(
        "Lead converted to client",
        "success",
        `${newClient.fullName} added to Clients with all notes preserved.`
      );
      return newClient;
    },
    [data.clients, data.leads, notify]
  );

  const addFollowUp = useCallback(
    (input: FollowUpInput): FollowUp => {
      const now = new Date().toISOString();
      const newFollowUp: FollowUp = {
        ...input,
        id: generateId("fu"),
        completed: false,
        createdAt: now,
        updatedAt: now,
        isDemo: false,
      };
      setData((prev) => ({
        ...prev,
        followUps: [newFollowUp, ...prev.followUps],
        activities: [
          makeActivity(
            "followup_added",
            "Follow-up scheduled",
            `${newFollowUp.title} · ${newFollowUp.contactName}`
          ),
          ...prev.activities,
        ].slice(0, 40),
        lastUpdated: now,
      }));
      notify("Follow-up created", "success", `Due ${newFollowUp.dueDate}.`);
      return newFollowUp;
    },
    [notify]
  );

  const updateFollowUp = useCallback(
    (id: string, input: Partial<FollowUpInput>) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.followUps.find((f) => f.id === id);
        if (!target) return prev;
        return {
          ...prev,
          followUps: prev.followUps.map((f) =>
            f.id === id ? { ...f, ...input, isDemo: false, updatedAt: now } : f
          ),
          activities: [
            makeActivity(
              "followup_updated",
              "Follow-up updated",
              `${input.title || target.title} · ${input.contactName || target.contactName}`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Follow-up updated", "success", "Changes saved locally.");
    },
    [notify]
  );

  const toggleFollowUpComplete = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      let nextCompleted = false;
      let targetTitle = "";
      setData((prev) => {
        const target = prev.followUps.find((f) => f.id === id);
        if (!target) return prev;
        nextCompleted = !target.completed;
        targetTitle = target.title;
        return {
          ...prev,
          followUps: prev.followUps.map((f) =>
            f.id === id
              ? {
                  ...f,
                  completed: nextCompleted,
                  completedAt: nextCompleted ? now : undefined,
                  updatedAt: now,
                }
              : f
          ),
          activities: [
            makeActivity(
              nextCompleted ? "followup_completed" : "followup_reopened",
              nextCompleted ? "Follow-up completed" : "Follow-up reopened",
              `${target.title} · ${target.contactName}`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify(
        nextCompleted ? "Follow-up completed" : "Follow-up reopened",
        nextCompleted ? "success" : "info",
        targetTitle
      );
    },
    [notify]
  );

  const deleteFollowUp = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setData((prev) => {
        const target = prev.followUps.find((f) => f.id === id);
        if (!target) return prev;
        return {
          ...prev,
          followUps: prev.followUps.filter((f) => f.id !== id),
          activities: [
            makeActivity(
              "followup_deleted",
              "Follow-up deleted",
              `${target.title} · ${target.contactName}`
            ),
            ...prev.activities,
          ].slice(0, 40),
          lastUpdated: now,
        };
      });
      notify("Follow-up deleted", "info", "Task removed from schedule.");
    },
    [notify]
  );

  const updateSettings = useCallback(
    (settings: Partial<WorkspaceSettings>) => {
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...settings },
        activities: [
          makeActivity(
            "settings_updated",
            "Settings updated",
            settings.theme
              ? `Switched theme to ${settings.theme} mode`
              : "Updated workspace display profile"
          ),
          ...prev.activities,
        ].slice(0, 40),
        lastUpdated: now,
      }));
      if (!settings.theme) {
        notify("Settings saved", "success", "Workspace preferences updated.");
      }
    },
    [notify]
  );

  const toggleTheme = useCallback(() => {
    setData((prev) => {
      const nextTheme = prev.settings.theme === "dark" ? "light" : "dark";
      return {
        ...prev,
        settings: { ...prev.settings, theme: nextTheme },
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const exportBackup = useCallback(() => {
    const filename = downloadJSONBackup(data);
    notify("Backup exported", "success", `Saved ${filename} to your device.`);
    return filename;
  }, [data, notify]);

  const parseImportJSON = useCallback((text: string): CRMData | null => {
    try {
      const parsed = JSON.parse(text) as unknown;
      return validateCRMData(parsed);
    } catch {
      return null;
    }
  }, []);

  const applyImportedData = useCallback(
    (imported: CRMData) => {
      const now = new Date().toISOString();
      setData({
        ...imported,
        activities: [
          makeActivity(
            "data_imported",
            "Backup imported",
            `Restored ${imported.clients.length} clients, ${imported.leads.length} leads, ${imported.followUps.length} follow-ups`
          ),
          ...imported.activities,
        ].slice(0, 40),
        lastUpdated: now,
      });
      notify(
        "Backup restored",
        "success",
        `Loaded ${imported.clients.length} clients, ${imported.leads.length} leads, and ${imported.followUps.length} follow-ups.`
      );
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createDemoData();
    const now = new Date().toISOString();
    setData({
      ...fresh,
      settings: {
        ...fresh.settings,
        theme: data.settings.theme,
      },
      activities: [
        makeActivity(
          "demo_reset",
          "Demo data reset",
          "Restored sample clients, leads, and follow-ups"
        ),
        ...fresh.activities,
      ].slice(0, 40),
      lastUpdated: now,
    });
    notify(
      "Demo data restored",
      "info",
      "Sample clients, leads, and follow-ups have been reset."
    );
  }, [data.settings.theme, notify]);

  const value = useMemo<CRMContextValue>(
    () => ({
      data,
      hydrated,
      notify,
      addClient,
      updateClient,
      deleteClient,
      addLead,
      updateLead,
      updateLeadStatus,
      deleteLead,
      convertLeadToClient,
      addFollowUp,
      updateFollowUp,
      toggleFollowUpComplete,
      deleteFollowUp,
      updateSettings,
      toggleTheme,
      exportBackup,
      parseImportJSON,
      applyImportedData,
      resetDemoData,
    }),
    [
      data,
      hydrated,
      notify,
      addClient,
      updateClient,
      deleteClient,
      addLead,
      updateLead,
      updateLeadStatus,
      deleteLead,
      convertLeadToClient,
      addFollowUp,
      updateFollowUp,
      toggleFollowUpComplete,
      deleteFollowUp,
      updateSettings,
      toggleTheme,
      exportBackup,
      parseImportJSON,
      applyImportedData,
      resetDemoData,
    ]
  );

  return (
    <CRMContext.Provider value={value}>
      {children}
      {/* Accessible toast stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm ${
              toast.variant === "success"
                ? "border-emerald-200 bg-white text-slate-900 dark:border-emerald-800/70 dark:bg-[#0f2944] dark:text-slate-100"
                : toast.variant === "error"
                  ? "border-rose-200 bg-white text-slate-900 dark:border-rose-800/70 dark:bg-[#241628] dark:text-slate-100"
                  : "border-slate-200 bg-white text-slate-900 dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:text-slate-100"
            }`}
          >
            {toast.variant === "success" && (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            {toast.variant === "error" && (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            {toast.variant === "info" && (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0b1f3a] dark:text-sky-400" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </CRMContext.Provider>
  );
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) {
    throw new Error("useCRM must be used within CRMProvider");
  }
  return ctx;
}
