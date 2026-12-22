"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Check,
  Pencil,
  Trash2,
  Calendar,
  Info,
  RotateCcw,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import {
  ConfirmDialog,
  DueBucketBadge,
  EmptyState,
  Modal,
  PageHeader,
  PriorityBadge,
  SampleBadge,
  btnEmeraldClass,
  btnPrimaryClass,
  btnSecondaryClass,
  cardClass,
  inputClass,
  labelClass,
  selectClass,
} from "@/components/shared/ui-primitives";
import {
  FOLLOW_UP_PRIORITIES,
  FOLLOW_UP_TYPES,
  type FollowUp,
  type FollowUpPriority,
  type FollowUpType,
} from "@/types/crm";
import {
  cn,
  formatRelativeDue,
  formatShortDate,
  getFollowUpDueBucket,
  toISODateLocal,
} from "@/lib/utils";

type FilterTab = "All" | "Overdue" | "Upcoming" | "Completed";

interface FollowUpFormState {
  title: string;
  contactName: string;
  relatedKey: string; // "none" | "client:<id>" | "lead:<id>"
  dueDate: string;
  type: FollowUpType;
  priority: FollowUpPriority;
  notes: string;
}

function defaultForm(includeToday = false): FollowUpFormState {
  return {
    title: "",
    contactName: "",
    relatedKey: "none",
    dueDate: includeToday ? toISODateLocal() : "",
    type: "Call",
    priority: "Medium",
    notes: "",
  };
}

export function FollowUpsView() {
  const searchParams = useSearchParams();
  const {
    data,
    addFollowUp,
    updateFollowUp,
    toggleFollowUpComplete,
    deleteFollowUp,
  } = useCRM();

  const [tab, setTab] = useState<FilterTab>("All");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(() => searchParams.get("new") === "1");
  const [editing, setEditing] = useState<FollowUp | null>(null);
  const [form, setForm] = useState<FollowUpFormState>(() => {
    const base = defaultForm(false);
    const clientId = searchParams.get("client");
    if (clientId) {
      const linked = data.clients.find((c) => c.id === clientId);
      if (linked) {
        base.relatedKey = `client:${linked.id}`;
        base.contactName = linked.companyName
          ? `${linked.fullName} (${linked.companyName})`
          : linked.fullName;
      }
    }
    return base;
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof FollowUpFormState, string>>
  >({});
  const [deleting, setDeleting] = useState<FollowUp | null>(null);

  const counts = useMemo(() => {
    let overdue = 0;
    let upcoming = 0;
    let completed = 0;
    for (const f of data.followUps) {
      const bucket = getFollowUpDueBucket(f.dueDate, f.completed);
      if (bucket === "overdue") overdue++;
      else if (bucket === "completed") completed++;
      else upcoming++;
    }
    return {
      All: data.followUps.length,
      Overdue: overdue,
      Upcoming: upcoming,
      Completed: completed,
    };
  }, [data.followUps]);

  const filteredFollowUps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.followUps
      .filter((f) => {
        const bucket = getFollowUpDueBucket(f.dueDate, f.completed);
        if (tab === "Overdue" && bucket !== "overdue") return false;
        if (tab === "Upcoming" && bucket !== "today" && bucket !== "upcoming")
          return false;
        if (tab === "Completed" && bucket !== "completed") return false;
        if (!q) return true;
        return (
          f.title.toLowerCase().includes(q) ||
          f.contactName.toLowerCase().includes(q) ||
          f.type.toLowerCase().includes(q) ||
          f.notes.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [data.followUps, query, tab]);

  const openAdd = () => {
    setEditing(null);
    setForm(defaultForm(true));
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (item: FollowUp) => {
    setEditing(item);
    setForm({
      title: item.title,
      contactName: item.contactName,
      relatedKey:
        item.relatedType && item.relatedType !== "none" && item.relatedId
          ? `${item.relatedType}:${item.relatedId}`
          : "none",
      dueDate: item.dueDate,
      type: item.type,
      priority: item.priority,
      notes: item.notes,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleRelatedChange = (value: string) => {
    if (value === "none") {
      setForm((prev) => ({ ...prev, relatedKey: value }));
      return;
    }
    const [kind, id] = value.split(":");
    if (kind === "client") {
      const c = data.clients.find((x) => x.id === id);
      if (c) {
        setForm((prev) => ({
          ...prev,
          relatedKey: value,
          contactName: c.companyName
            ? `${c.fullName} (${c.companyName})`
            : c.fullName,
        }));
      }
    } else if (kind === "lead") {
      const l = data.leads.find((x) => x.id === id);
      if (l) {
        setForm((prev) => ({
          ...prev,
          relatedKey: value,
          contactName: l.companyName
            ? `${l.fullName} (${l.companyName})`
            : l.fullName,
        }));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof FollowUpFormState, string>> = {};
    if (!form.title.trim()) nextErrors.title = "Task title is required.";
    if (!form.contactName.trim())
      nextErrors.contactName = "Contact name is required.";
    if (!form.dueDate) nextErrors.dueDate = "Due date is required.";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    let relatedType: "client" | "lead" | "none" = "none";
    let relatedId: string | undefined;
    if (form.relatedKey.startsWith("client:")) {
      relatedType = "client";
      relatedId = form.relatedKey.replace("client:", "");
    } else if (form.relatedKey.startsWith("lead:")) {
      relatedType = "lead";
      relatedId = form.relatedKey.replace("lead:", "");
    }

    const payload = {
      title: form.title.trim(),
      contactName: form.contactName.trim(),
      relatedType,
      relatedId,
      dueDate: form.dueDate,
      type: form.type,
      priority: form.priority,
      notes: form.notes.trim(),
    };

    if (editing) {
      updateFollowUp(editing.id, payload);
    } else {
      addFollowUp(payload);
    }
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Follow-ups"
        description="Track upcoming, overdue, and completed outreach dates with clear notes."
        actions={
          <button type="button" onClick={openAdd} className={btnEmeraldClass}>
            <Plus className="h-4 w-4" />
            Add Follow-up
          </button>
        }
      />

      {/* Honest notification disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-[#1e3a5f] dark:bg-[#0d1f38] dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0b1f3a] dark:text-emerald-400" />
        <p>
          CLIENTORA tracks follow-up dates and priorities locally inside your
          browser. It does <strong>not</strong> send real email, SMS, or phone
          notifications.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className={cn(cardClass, "space-y-4 p-4 sm:p-5")}>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search follow-ups by title, contact, type, or notes..."
            aria-label="Search follow-ups"
            className={cn(inputClass, "pl-10")}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["All", "Overdue", "Upcoming", "Completed"] as FilterTab[]).map(
            (name) => {
              const active = tab === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setTab(name)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#0b1f3a] text-white dark:bg-emerald-500 dark:text-[#071324]"
                      : name === "Overdue" && counts.Overdue > 0
                        ? "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#142b4a] dark:text-slate-300 dark:hover:bg-[#1e3a5f]"
                  )}
                >
                  <span>{name}</span>
                  <span
                    className={cn(
                      "tabular-nums rounded-full px-1.5 text-[10px]",
                      active
                        ? "bg-white/20 text-white dark:bg-[#071324]/20 dark:text-[#071324]"
                        : "bg-white text-slate-600 dark:bg-[#0d1f38] dark:text-slate-300"
                    )}
                  >
                    {counts[name]}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* List */}
      {filteredFollowUps.length === 0 ? (
        <EmptyState
          title={
            data.followUps.length === 0
              ? "No follow-ups scheduled"
              : "No matching follow-ups"
          }
          description={
            data.followUps.length === 0
              ? "Create your first follow-up reminder with a due date and contact notes."
              : "Try switching tabs or clearing your search query."
          }
          action={
            data.followUps.length === 0 ? (
              <button
                type="button"
                onClick={openAdd}
                className={btnPrimaryClass}
              >
                <Plus className="h-4 w-4" />
                Add First Follow-up
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTab("All");
                  setQuery("");
                }}
                className={btnSecondaryClass}
              >
                Show all follow-ups
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredFollowUps.map((item) => {
            const bucket = getFollowUpDueBucket(item.dueDate, item.completed);
            return (
              <article
                key={item.id}
                className={cn(
                  cardClass,
                  "flex flex-col gap-4 p-4 transition-all sm:flex-row sm:items-start sm:justify-between sm:p-5",
                  bucket === "overdue" &&
                    "border-rose-200/90 dark:border-rose-900/70",
                  item.completed && "opacity-80"
                )}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleFollowUpComplete(item.id)}
                    aria-label={
                      item.completed
                        ? `Reopen "${item.title}"`
                        : `Mark "${item.title}" completed`
                    }
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                      item.completed
                        ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-500 dark:bg-emerald-500 dark:text-[#071324]"
                        : "border-slate-300 text-transparent hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-600 dark:hover:border-emerald-400 dark:hover:bg-emerald-950/60"
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        className={cn(
                          "text-sm font-bold text-[#0b1f3a] sm:text-base dark:text-white",
                          item.completed && "line-through opacity-70"
                        )}
                      >
                        {item.title}
                      </h2>
                      <DueBucketBadge bucket={bucket} />
                      <PriorityBadge priority={item.priority} />
                      {item.isDemo && <SampleBadge />}
                    </div>

                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {item.contactName} · {item.type}
                    </p>

                    <p
                      className={cn(
                        "inline-flex items-center gap-1.5 text-xs font-semibold",
                        bucket === "overdue"
                          ? "text-rose-600 dark:text-rose-400"
                          : bucket === "today"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-slate-500 dark:text-slate-400"
                      )}
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {formatShortDate(item.dueDate)} ({formatRelativeDue(item.dueDate, item.completed)})
                    </p>

                    {item.notes && (
                      <p className="pt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0 dark:border-[#1e3a5f]">
                  <button
                    type="button"
                    onClick={() => toggleFollowUpComplete(item.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      item.completed
                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#142b4a] dark:text-slate-200"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                    )}
                  >
                    {item.completed ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reopen
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Complete
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-400 dark:hover:bg-[#142b4a] dark:hover:text-emerald-300"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Follow-up Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Follow-up" : "Create Follow-up"}
        subtitle="Set a clear due date, optional client or lead link, and action notes."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="fu-title" className={labelClass}>
              Follow-up Title *
            </label>
            <input
              id="fu-title"
              type="text"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              placeholder="e.g. Send revised proposal & timeline"
              className={inputClass}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fu-related" className={labelClass}>
                Link to Client or Lead
              </label>
              <select
                id="fu-related"
                value={form.relatedKey}
                onChange={(e) => handleRelatedChange(e.target.value)}
                className={selectClass}
              >
                <option value="none">No linked record (manual)</option>
                {data.clients.length > 0 && (
                  <optgroup label="Clients">
                    {data.clients.map((c) => (
                      <option key={c.id} value={`client:${c.id}`}>
                        {c.fullName}
                        {c.companyName ? ` — ${c.companyName}` : ""}
                      </option>
                    ))}
                  </optgroup>
                )}
                {data.leads.length > 0 && (
                  <optgroup label="Leads">
                    {data.leads.map((l) => (
                      <option key={l.id} value={`lead:${l.id}`}>
                        {l.fullName}
                        {l.companyName ? ` — ${l.companyName}` : ""}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div>
              <label htmlFor="fu-contact" className={labelClass}>
                Contact Name *
              </label>
              <input
                id="fu-contact"
                type="text"
                value={form.contactName}
                onChange={(e) => {
                  setForm({ ...form, contactName: e.target.value });
                  if (errors.contactName)
                    setErrors({ ...errors, contactName: undefined });
                }}
                placeholder="e.g. Priya Nair"
                className={inputClass}
              />
              {errors.contactName && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.contactName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="fu-date" className={labelClass}>
                Due Date *
              </label>
              <input
                id="fu-date"
                type="date"
                value={form.dueDate}
                onChange={(e) => {
                  setForm({ ...form, dueDate: e.target.value });
                  if (errors.dueDate)
                    setErrors({ ...errors, dueDate: undefined });
                }}
                className={inputClass}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="fu-type" className={labelClass}>
                  Type
                </label>
                <select
                  id="fu-type"
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value as FollowUpType })
                  }
                  className={selectClass}
                >
                  {FOLLOW_UP_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fu-priority" className={labelClass}>
                  Priority
                </label>
                <select
                  id="fu-priority"
                  value={form.priority}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      priority: e.target.value as FollowUpPriority,
                    })
                  }
                  className={selectClass}
                >
                  {FOLLOW_UP_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="fu-notes" className={labelClass}>
              Notes
            </label>
            <textarea
              id="fu-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Talking points, files to attach, or outcome summary..."
              className={inputClass}
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end dark:border-[#1e3a5f]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className={btnSecondaryClass}
            >
              Cancel
            </button>
            <button type="submit" className={btnEmeraldClass}>
              {editing ? "Save Changes" : "Save Follow-up"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteFollowUp(deleting.id);
        }}
        title="Delete follow-up?"
        description={`Are you sure you want to remove "${deleting?.title || ""}" from your schedule?`}
        confirmLabel="Delete Follow-up"
      />
    </div>
  );
}
