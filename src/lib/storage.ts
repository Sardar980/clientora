import type { BackupPayload, CRMData } from "@/types/crm";
import { createDemoData } from "@/lib/demo-data";

export const STORAGE_KEY = "clientora_crm_v1";

export function loadCRMData(): CRMData {
  if (typeof window === "undefined") {
    return createDemoData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDemoData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const parsed = JSON.parse(raw) as unknown;
    const validated = validateCRMData(parsed);
    if (validated) {
      let migrated = false;
      if (validated.settings.profileName === "Nadia Rahman") {
        validated.settings.profileName = "Mobeen Ul Islam";
        migrated = true;
      }
      if (validated.settings.businessName === "Northstar Advisory") {
        validated.settings.businessName = "Mobeen Digital Solutions";
        migrated = true;
      }
      if (migrated) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
      }
      return validated;
    }

    const fallback = createDemoData();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  } catch {
    return createDemoData();
  }
}

export function saveCRMData(data: CRMData): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getStorageSizeKB(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || "";
    return Math.round((new Blob([raw]).size / 1024) * 10) / 10;
  } catch {
    return 0;
  }
}

export function buildBackupPayload(data: CRMData): BackupPayload {
  return {
    app: "CLIENTORA",
    exportedAt: new Date().toISOString(),
    version: 1,
    data,
  };
}

export function downloadJSONBackup(data: CRMData): string {
  const payload = buildBackupPayload(data);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const datePart = new Date().toISOString().slice(0, 10);
  const filename = `clientora-backup-${datePart}.json`;

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return filename;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const VALID_CLIENT_STATUSES = new Set(["Active", "Onboarding", "Completed", "Inactive"]);
const VALID_LEAD_STATUSES = new Set(["New", "Contacted", "Interested", "Converted", "Lost"]);
const VALID_FOLLOWUP_TYPES = new Set(["Call", "Email", "Meeting", "Proposal", "Check-in"]);
const VALID_PRIORITIES = new Set(["High", "Medium", "Low"]);

export function validateCRMData(raw: unknown): CRMData | null {
  if (!isObject(raw)) return null;

  const candidate = isObject(raw.data) ? raw.data : raw;

  if (
    !Array.isArray(candidate.clients) ||
    !Array.isArray(candidate.leads) ||
    !Array.isArray(candidate.followUps)
  ) {
    return null;
  }

  const now = new Date().toISOString();

  const clients = candidate.clients
    .filter(isObject)
    .filter((c) => typeof c.id === "string" && typeof c.fullName === "string")
    .map((c) => ({
      id: String(c.id),
      fullName: String(c.fullName),
      companyName: typeof c.companyName === "string" ? c.companyName : "",
      email: typeof c.email === "string" ? c.email : "",
      phone: typeof c.phone === "string" ? c.phone : "",
      businessType: typeof c.businessType === "string" ? c.businessType : "Other",
      status: VALID_CLIENT_STATUSES.has(String(c.status))
        ? (c.status as CRMData["clients"][number]["status"])
        : "Active",
      notes: typeof c.notes === "string" ? c.notes : "",
      createdAt: typeof c.createdAt === "string" ? c.createdAt : now,
      updatedAt: typeof c.updatedAt === "string" ? c.updatedAt : now,
      sourceLeadId: typeof c.sourceLeadId === "string" ? c.sourceLeadId : undefined,
      isDemo: Boolean(c.isDemo),
    }));

  const leads = candidate.leads
    .filter(isObject)
    .filter((l) => typeof l.id === "string" && typeof l.fullName === "string")
    .map((l) => ({
      id: String(l.id),
      fullName: String(l.fullName),
      companyName: typeof l.companyName === "string" ? l.companyName : "",
      email: typeof l.email === "string" ? l.email : "",
      phone: typeof l.phone === "string" ? l.phone : "",
      source: typeof l.source === "string" ? l.source : "Other",
      estimatedValue:
        typeof l.estimatedValue === "number" && Number.isFinite(l.estimatedValue)
          ? Math.max(0, l.estimatedValue)
          : Number(l.estimatedValue) || 0,
      status: VALID_LEAD_STATUSES.has(String(l.status))
        ? (l.status as CRMData["leads"][number]["status"])
        : "New",
      notes: typeof l.notes === "string" ? l.notes : "",
      createdAt: typeof l.createdAt === "string" ? l.createdAt : now,
      updatedAt: typeof l.updatedAt === "string" ? l.updatedAt : now,
      convertedClientId:
        typeof l.convertedClientId === "string" ? l.convertedClientId : undefined,
      isDemo: Boolean(l.isDemo),
    }));

  const followUps = candidate.followUps
    .filter(isObject)
    .filter(
      (f) =>
        typeof f.id === "string" &&
        typeof f.title === "string" &&
        typeof f.dueDate === "string"
    )
    .map((f) => ({
      id: String(f.id),
      title: String(f.title),
      contactName: typeof f.contactName === "string" ? f.contactName : "General",
      relatedType:
        f.relatedType === "client" || f.relatedType === "lead"
          ? (f.relatedType as "client" | "lead")
          : ("none" as const),
      relatedId: typeof f.relatedId === "string" ? f.relatedId : undefined,
      dueDate: String(f.dueDate).slice(0, 10),
      type: VALID_FOLLOWUP_TYPES.has(String(f.type))
        ? (f.type as CRMData["followUps"][number]["type"])
        : "Call",
      priority: VALID_PRIORITIES.has(String(f.priority))
        ? (f.priority as CRMData["followUps"][number]["priority"])
        : "Medium",
      notes: typeof f.notes === "string" ? f.notes : "",
      completed: Boolean(f.completed),
      completedAt: typeof f.completedAt === "string" ? f.completedAt : undefined,
      createdAt: typeof f.createdAt === "string" ? f.createdAt : now,
      updatedAt: typeof f.updatedAt === "string" ? f.updatedAt : now,
      isDemo: Boolean(f.isDemo),
    }));

  const activities = Array.isArray(candidate.activities)
    ? candidate.activities
        .filter(isObject)
        .filter((a) => typeof a.id === "string" && typeof a.title === "string")
        .map((a) => ({
          id: String(a.id),
          type: (typeof a.type === "string"
            ? a.type
            : "client_updated") as CRMData["activities"][number]["type"],
          title: String(a.title),
          description: typeof a.description === "string" ? a.description : "",
          timestamp: typeof a.timestamp === "string" ? a.timestamp : now,
        }))
        .slice(0, 40)
    : [];

  const rawSettings = isObject(candidate.settings) ? candidate.settings : {};
  const settings = {
    businessName:
      typeof rawSettings.businessName === "string" && rawSettings.businessName.trim()
        ? rawSettings.businessName.trim()
        : "CLIENTORA Workspace",
    profileName:
      typeof rawSettings.profileName === "string" && rawSettings.profileName.trim()
        ? rawSettings.profileName.trim()
        : "Workspace Owner",
    theme:
      rawSettings.theme === "dark" ? ("dark" as const) : ("light" as const),
  };

  return {
    version: 1,
    clients,
    leads,
    followUps,
    activities,
    settings,
    lastUpdated: typeof candidate.lastUpdated === "string" ? candidate.lastUpdated : now,
  };
}
