"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Repeat2,
  Mail,
  Phone,
  Building2,
  DollarSign,
  Compass,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import {
  ConfirmDialog,
  EmptyState,
  LeadStatusBadge,
  Modal,
  PageHeader,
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
  BUSINESS_TYPES,
  LEAD_SOURCES,
  LEAD_STATUSES,
  type ClientStatus,
  type Lead,
  type LeadStatus,
} from "@/types/crm";
import { cn, formatCurrency, getInitials, isValidEmail } from "@/lib/utils";

interface LeadFormState {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  source: string;
  estimatedValue: string;
  status: LeadStatus;
  notes: string;
}

const EMPTY_FORM: LeadFormState = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  source: LEAD_SOURCES[0],
  estimatedValue: "",
  status: "New",
  notes: "",
};

export function LeadsView() {
  const searchParams = useSearchParams();
  const {
    data,
    addLead,
    updateLead,
    updateLeadStatus,
    deleteLead,
    convertLeadToClient,
  } = useCRM();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(() => {
    const paramStatus = searchParams.get("status");
    return paramStatus && LEAD_STATUSES.includes(paramStatus as LeadStatus)
      ? paramStatus
      : "All";
  });

  const [formOpen, setFormOpen] = useState(() => searchParams.get("new") === "1");
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [form, setForm] = useState<LeadFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof LeadFormState, string>>>({});

  const [viewingLead, setViewingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [convertBusinessType, setConvertBusinessType] = useState(BUSINESS_TYPES[0]);
  const [convertClientStatus, setConvertClientStatus] =
    useState<ClientStatus>("Onboarding");
  const [justConvertedName, setJustConvertedName] = useState<string | null>(null);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.leads.filter((l) => {
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.companyName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q) ||
        l.notes.toLowerCase().includes(q)
      );
    });
  }, [data.leads, query, statusFilter]);

  const stats = useMemo(() => {
    const byStatus: Record<string, number> = { All: data.leads.length };
    for (const s of LEAD_STATUSES) {
      byStatus[s] = data.leads.filter((l) => l.status === s).length;
    }
    const activePipelineValue = data.leads
      .filter((l) => l.status !== "Lost" && l.status !== "Converted")
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
    const convertedValue = data.leads
      .filter((l) => l.status === "Converted")
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);
    return { byStatus, activePipelineValue, convertedValue };
  }, [data.leads]);

  const openAddModal = () => {
    setEditingLead(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setForm({
      fullName: lead.fullName,
      companyName: lead.companyName,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      estimatedValue: lead.estimatedValue > 0 ? String(lead.estimatedValue) : "",
      status: lead.status,
      notes: lead.notes,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof LeadFormState, string>> = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = "Contact name is required.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    const numericVal = form.estimatedValue.trim()
      ? Number(form.estimatedValue)
      : 0;
    if (Number.isNaN(numericVal) || numericVal < 0) {
      nextErrors.estimatedValue = "Enter a valid non-negative amount.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      companyName: form.companyName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      source: form.source,
      estimatedValue: Math.round(numericVal),
      status: form.status,
      notes: form.notes.trim(),
    };

    if (editingLead) {
      updateLead(editingLead.id, payload);
      if (viewingLead?.id === editingLead.id) {
        setViewingLead({ ...editingLead, ...payload, isDemo: false });
      }
    } else {
      addLead(payload);
    }

    setFormOpen(false);
    setEditingLead(null);
  };

  const handleConfirmConvert = () => {
    if (!convertingLead) return;
    const created = convertLeadToClient(convertingLead.id, {
      businessType: convertBusinessType,
      status: convertClientStatus,
    });
    if (created) {
      setJustConvertedName(created.fullName);
    }
    setConvertingLead(null);
    setViewingLead(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads"
        description="Track prospective deals, update pipeline stages, and convert wins directly into clients."
        actions={
          <button type="button" onClick={openAddModal} className={btnEmeraldClass}>
            <Plus className="h-4 w-4" />
            Add Lead
          </button>
        }
      />

      {justConvertedName && (
        <div className="flex flex-col items-start justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 sm:flex-row sm:items-center dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>{justConvertedName}</strong> has been converted to a client
              with all contact details and notes preserved.
            </span>
          </div>
          <Link
            href="/clients"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-300"
          >
            Open Clients
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Pipeline Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={cn(cardClass, "px-5 py-4")}>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Active Pipeline Value
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0b1f3a] dark:text-white">
            {formatCurrency(stats.activePipelineValue)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            New, Contacted &amp; Interested leads
          </p>
        </div>
        <div className={cn(cardClass, "px-5 py-4")}>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Converted Deal Value
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(stats.convertedValue)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {stats.byStatus.Converted ?? 0} converted leads
          </p>
        </div>
        <div className={cn(cardClass, "px-5 py-4")}>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Conversion Rate
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-[#0b1f3a] dark:text-white">
            {data.leads.length > 0
              ? `${Math.round(
                  ((stats.byStatus.Converted ?? 0) / data.leads.length) * 100
                )}%`
              : "0%"}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Across {data.leads.length} total leads
          </p>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className={cn(cardClass, "space-y-4 p-4 sm:p-5")}>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads by name, company, email, source, or notes..."
            aria-label="Search leads"
            className={cn(inputClass, "pl-10")}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", ...LEAD_STATUSES].map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-[#0b1f3a] text-white dark:bg-emerald-500 dark:text-[#071324]"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#142b4a] dark:text-slate-300 dark:hover:bg-[#1e3a5f]"
                )}
              >
                <span>{status}</span>
                <span
                  className={cn(
                    "tabular-nums rounded-full px-1.5 text-[10px]",
                    active
                      ? "bg-white/20 text-white dark:bg-[#071324]/20 dark:text-[#071324]"
                      : "bg-white text-slate-500 dark:bg-[#0d1f38] dark:text-slate-400"
                  )}
                >
                  {stats.byStatus[status] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filteredLeads.length === 0 ? (
        <EmptyState
          title={
            data.leads.length === 0 ? "No leads yet" : "No matching leads"
          }
          description={
            data.leads.length === 0
              ? "Capture your first prospect with estimated deal value and source tracking."
              : "Try adjusting your search query or status filter."
          }
          action={
            data.leads.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className={btnPrimaryClass}
              >
                <Plus className="h-4 w-4" />
                Add First Lead
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("All");
                }}
                className={btnSecondaryClass}
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className={cn(cardClass, "hidden overflow-hidden md:block")}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-[#1e3a5f] dark:bg-[#071324]/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Lead</th>
                    <th className="px-5 py-3.5">Source</th>
                    <th className="px-5 py-3.5">Est. Value</th>
                    <th className="px-5 py-3.5">Stage</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1e3a5f]">
                  {filteredLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#142b4a]/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {getInitials(lead.fullName)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setViewingLead(lead)}
                                className="truncate font-bold text-[#0b1f3a] hover:text-emerald-700 dark:text-white dark:hover:text-emerald-300"
                              >
                                {lead.fullName}
                              </button>
                              {lead.isDemo && <SampleBadge />}
                            </div>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {lead.companyName || lead.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {lead.source}
                      </td>
                      <td className="tabular-nums px-5 py-4 text-sm font-bold text-[#0b1f3a] dark:text-white">
                        {formatCurrency(lead.estimatedValue)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Update status for ${lead.fullName}`}
                          value={lead.status}
                          onChange={(e) =>
                            updateLeadStatus(lead.id, e.target.value as LeadStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-200"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {lead.status !== "Converted" && (
                            <button
                              type="button"
                              onClick={() => {
                                setConvertBusinessType(BUSINESS_TYPES[0]);
                                setConvertClientStatus("Onboarding");
                                setConvertingLead(lead);
                              }}
                              title="Convert lead to client"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                            >
                              <Repeat2 className="h-3.5 w-3.5" />
                              Convert
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setViewingLead(lead)}
                            title="View lead details"
                            aria-label={`View ${lead.fullName}`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#0b1f3a] dark:text-slate-400 dark:hover:bg-[#142b4a] dark:hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(lead)}
                            title="Edit lead"
                            aria-label={`Edit ${lead.fullName}`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-400 dark:hover:bg-[#142b4a] dark:hover:text-emerald-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingLead(lead)}
                            title="Delete lead"
                            aria-label={`Delete ${lead.fullName}`}
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="grid gap-3 md:hidden">
            {filteredLeads.map((lead) => (
              <div key={lead.id} className={cn(cardClass, "p-4")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingLead(lead)}
                        className="text-left text-sm font-bold text-[#0b1f3a] dark:text-white"
                      >
                        {lead.fullName}
                      </button>
                      {lead.isDemo && <SampleBadge />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lead.companyName || lead.email} · {lead.source}
                    </p>
                  </div>
                  <LeadStatusBadge status={lead.status} />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="tabular-nums text-sm font-extrabold text-[#0b1f3a] dark:text-white">
                    {formatCurrency(lead.estimatedValue)}
                  </span>
                  <select
                    aria-label={`Update status for ${lead.fullName}`}
                    value={lead.status}
                    onChange={(e) =>
                      updateLeadStatus(lead.id, e.target.value as LeadStatus)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-200"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-100 pt-3 dark:border-[#1e3a5f]">
                  {lead.status !== "Converted" && (
                    <button
                      type="button"
                      onClick={() => {
                        setConvertBusinessType(BUSINESS_TYPES[0]);
                        setConvertClientStatus("Onboarding");
                        setConvertingLead(lead);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      <Repeat2 className="h-3.5 w-3.5" />
                      Convert
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setViewingLead(lead)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(lead)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingLead(lead)}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add / Edit Lead Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingLead ? "Edit Lead" : "Add New Lead"}
        subtitle="Track contact info, lead source, estimated value, and next steps."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-fullName" className={labelClass}>
                Full Name *
              </label>
              <input
                id="lead-fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => {
                  setForm({ ...form, fullName: e.target.value });
                  if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                }}
                placeholder="e.g. Sofia Benitez"
                className={inputClass}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="lead-company" className={labelClass}>
                Company Name
              </label>
              <input
                id="lead-company"
                type="text"
                value={form.companyName}
                onChange={(e) =>
                  setForm({ ...form, companyName: e.target.value })
                }
                placeholder="e.g. Solstice Roasters"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="lead-email" className={labelClass}>
                Email *
              </label>
              <input
                id="lead-email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                placeholder="sofia@company.com"
                className={inputClass}
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="lead-phone" className={labelClass}>
                Phone
              </label>
              <input
                id="lead-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 018-2410"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="lead-source" className={labelClass}>
                Lead Source
              </label>
              <select
                id="lead-source"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className={selectClass}
              >
                {LEAD_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lead-value" className={labelClass}>
                Estimated Deal Value ($)
              </label>
              <input
                id="lead-value"
                type="number"
                min="0"
                step="100"
                value={form.estimatedValue}
                onChange={(e) => {
                  setForm({ ...form, estimatedValue: e.target.value });
                  if (errors.estimatedValue)
                    setErrors({ ...errors, estimatedValue: undefined });
                }}
                placeholder="e.g. 12500"
                className={inputClass}
              />
              {errors.estimatedValue && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.estimatedValue}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="lead-status" className={labelClass}>
                Status
              </label>
              <select
                id="lead-status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as LeadStatus })
                }
                className={selectClass}
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="lead-notes" className={labelClass}>
              Notes
            </label>
            <textarea
              id="lead-notes"
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Discovery notes, timeline, objections, decision maker..."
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
              {editingLead ? "Save Changes" : "Save Lead"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Lead Details Modal */}
      <Modal
        open={Boolean(viewingLead)}
        onClose={() => setViewingLead(null)}
        title={viewingLead?.fullName || "Lead Details"}
        subtitle={viewingLead?.companyName || "Prospective contact"}
        maxWidth="lg"
      >
        {viewingLead && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <LeadStatusBadge status={viewingLead.status} />
              {viewingLead.isDemo && <SampleBadge />}
            </div>

            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 dark:bg-[#071324]">
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Mail className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">{viewingLead.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Phone className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{viewingLead.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Building2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{viewingLead.companyName || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Compass className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Source: {viewingLead.source}</span>
              </div>
              <div className="flex items-center gap-2.5 font-bold text-[#0b1f3a] sm:col-span-2 dark:text-white">
                <DollarSign className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Estimated Deal Value: {formatCurrency(viewingLead.estimatedValue)}
                </span>
              </div>
            </div>

            <div>
              <h3 className={labelClass}>Notes</h3>
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-300">
                {viewingLead.notes || "No notes recorded yet."}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-between dark:border-[#1e3a5f]">
              <button
                type="button"
                onClick={() => {
                  const target = viewingLead;
                  setViewingLead(null);
                  openEditModal(target);
                }}
                className={btnSecondaryClass}
              >
                <Pencil className="h-4 w-4" />
                Edit Lead
              </button>

              <div className="flex flex-wrap justify-end gap-2.5">
                {viewingLead.status !== "Converted" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setConvertBusinessType(BUSINESS_TYPES[0]);
                      setConvertClientStatus("Onboarding");
                      setConvertingLead(viewingLead);
                    }}
                    className={btnEmeraldClass}
                  >
                    <Repeat2 className="h-4 w-4" />
                    Convert to Client
                  </button>
                ) : (
                  <Link href="/clients" className={btnPrimaryClass}>
                    View in Clients
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Convert Lead to Client Modal */}
      <Modal
        open={Boolean(convertingLead)}
        onClose={() => setConvertingLead(null)}
        title="Convert Lead to Client"
        subtitle="Creates a client record while preserving contact info, source, deal value, and notes."
        maxWidth="md"
      >
        {convertingLead && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <p className="font-bold text-[#0b1f3a] dark:text-white">
                {convertingLead.fullName}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {convertingLead.companyName || "Individual"} ·{" "}
                {convertingLead.email} ·{" "}
                {formatCurrency(convertingLead.estimatedValue)}
              </p>
              <p className="mt-2 text-xs text-emerald-800 dark:text-emerald-300">
                Linked follow-ups and lead notes will be copied automatically, and
                the lead status will update to <strong>Converted</strong>.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="convert-business-type" className={labelClass}>
                  Client Business Type
                </label>
                <select
                  id="convert-business-type"
                  value={convertBusinessType}
                  onChange={(e) => setConvertBusinessType(e.target.value)}
                  className={selectClass}
                >
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="convert-client-status" className={labelClass}>
                  Initial Client Status
                </label>
                <select
                  id="convert-client-status"
                  value={convertClientStatus}
                  onChange={(e) =>
                    setConvertClientStatus(e.target.value as ClientStatus)
                  }
                  className={selectClass}
                >
                  <option value="Onboarding">Onboarding</option>
                  <option value="Active">Active</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end dark:border-[#1e3a5f]">
              <button
                type="button"
                onClick={() => setConvertingLead(null)}
                className={btnSecondaryClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmConvert}
                className={btnEmeraldClass}
              >
                <Repeat2 className="h-4 w-4" />
                Confirm Conversion
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingLead)}
        onClose={() => setDeletingLead(null)}
        onConfirm={() => {
          if (deletingLead) deleteLead(deletingLead.id);
        }}
        title="Delete lead?"
        description={`Are you sure you want to remove "${deletingLead?.fullName || ""}" from your lead pipeline? This cannot be undone.`}
        confirmLabel="Delete Lead"
      />
    </div>
  );
}
