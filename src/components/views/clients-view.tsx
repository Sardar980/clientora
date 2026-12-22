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
  Mail,
  Phone,
  Building2,
  Briefcase,
  CalendarPlus,
  Filter,
} from "lucide-react";
import { useCRM } from "@/components/providers/crm-provider";
import {
  ClientStatusBadge,
  ConfirmDialog,
  EmptyState,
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
  CLIENT_STATUSES,
  type Client,
  type ClientStatus,
} from "@/types/crm";
import {
  cn,
  formatShortDate,
  getInitials,
  isValidEmail,
} from "@/lib/utils";

interface ClientFormState {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  businessType: string;
  status: ClientStatus;
  notes: string;
}

const EMPTY_FORM: ClientFormState = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  businessType: BUSINESS_TYPES[0],
  status: "Active",
  notes: "",
};

export function ClientsView() {
  const searchParams = useSearchParams();
  const { data, addClient, updateClient, deleteClient } = useCRM();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(() => {
    const paramStatus = searchParams.get("status");
    return paramStatus && CLIENT_STATUSES.includes(paramStatus as ClientStatus)
      ? paramStatus
      : "All";
  });
  const [recordFilter, setRecordFilter] = useState<"All" | "Sample" | "Custom">(
    "All"
  );

  const [formOpen, setFormOpen] = useState(() => searchParams.get("new") === "1");
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form, setForm] = useState<ClientFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ClientFormState, string>>>({});

  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.clients.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (recordFilter === "Sample" && !c.isDemo) return false;
      if (recordFilter === "Custom" && c.isDemo) return false;
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.companyName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.businessType.toLowerCase().includes(q) ||
        c.notes.toLowerCase().includes(q)
      );
    });
  }, [data.clients, query, recordFilter, statusFilter]);

  const countsByStatus = useMemo(() => {
    const map: Record<string, number> = { All: data.clients.length };
    for (const s of CLIENT_STATUSES) {
      map[s] = data.clients.filter((c) => c.status === s).length;
    }
    return map;
  }, [data.clients]);

  const linkedFollowUps = useMemo(() => {
    if (!viewingClient) return [];
    return data.followUps.filter(
      (f) => f.relatedType === "client" && f.relatedId === viewingClient.id
    );
  }, [data.followUps, viewingClient]);

  const openAddModal = () => {
    setEditingClient(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setForm({
      fullName: client.fullName,
      companyName: client.companyName,
      email: client.email,
      phone: client.phone,
      businessType: client.businessType,
      status: client.status,
      notes: client.notes,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<keyof ClientFormState, string>> = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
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
      businessType: form.businessType,
      status: form.status,
      notes: form.notes.trim(),
    };

    if (editingClient) {
      updateClient(editingClient.id, payload);
      if (viewingClient?.id === editingClient.id) {
        setViewingClient({ ...editingClient, ...payload, isDemo: false });
      }
    } else {
      addClient(payload);
    }
    setFormOpen(false);
    setEditingClient(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        description="Manage active accounts, onboarding progress, completed projects, and client notes."
        actions={
          <button type="button" onClick={openAddModal} className={btnEmeraldClass}>
            <Plus className="h-4 w-4" />
            Add Client
          </button>
        }
      />

      {/* Search & Filter Toolbar */}
      <div className={cn(cardClass, "space-y-4 p-4 sm:p-5")}>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, company, email, phone, or business type..."
              aria-label="Search clients"
              className={cn(inputClass, "pl-10")}
            />
          </div>

          <div className="flex items-center gap-2 sm:w-48">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={recordFilter}
              onChange={(e) =>
                setRecordFilter(e.target.value as "All" | "Sample" | "Custom")
              }
              aria-label="Filter by record origin"
              className={selectClass}
            >
              <option value="All">All records</option>
              <option value="Custom">My records</option>
              <option value="Sample">Sample records</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", ...CLIENT_STATUSES].map((status) => {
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
                    "tabular-nums rounded-full px-1.5 py-0.2 text-[10px]",
                    active
                      ? "bg-white/20 text-white dark:bg-[#071324]/20 dark:text-[#071324]"
                      : "bg-white text-slate-500 dark:bg-[#0d1f38] dark:text-slate-400"
                  )}
                >
                  {countsByStatus[status] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filteredClients.length === 0 ? (
        <EmptyState
          title={
            data.clients.length === 0
              ? "No clients yet"
              : "No matching clients"
          }
          description={
            data.clients.length === 0
              ? "Add your first client record to start organizing contact info, business types, and notes."
              : "Try clearing your search or choosing another status filter."
          }
          action={
            data.clients.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className={btnPrimaryClass}
              >
                <Plus className="h-4 w-4" />
                Add First Client
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("All");
                  setRecordFilter("All");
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
                    <th className="px-5 py-3.5">Client</th>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">Business Type</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1e3a5f]">
                  {filteredClients.map((client) => (
                    <tr
                      key={client.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#142b4a]/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0b1f3a] text-xs font-bold text-emerald-300 dark:bg-[#142b4a]">
                            {getInitials(client.fullName)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setViewingClient(client)}
                                className="truncate font-bold text-[#0b1f3a] hover:text-emerald-700 dark:text-white dark:hover:text-emerald-300"
                              >
                                {client.fullName}
                              </button>
                              {client.isDemo && <SampleBadge />}
                            </div>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {client.companyName || "Independent client"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                          {client.email}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {client.phone || "No phone listed"}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {client.businessType}
                      </td>
                      <td className="px-5 py-4">
                        <ClientStatusBadge status={client.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingClient(client)}
                            title="View client details"
                            aria-label={`View ${client.fullName}`}
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0b1f3a] dark:text-slate-400 dark:hover:bg-[#142b4a] dark:hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(client)}
                            title="Edit client"
                            aria-label={`Edit ${client.fullName}`}
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-400 dark:hover:bg-[#142b4a] dark:hover:text-emerald-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingClient(client)}
                            title="Delete client"
                            aria-label={`Delete ${client.fullName}`}
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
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
            {filteredClients.map((client) => (
              <div key={client.id} className={cn(cardClass, "p-4")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingClient(client)}
                        className="text-left text-sm font-bold text-[#0b1f3a] dark:text-white"
                      >
                        {client.fullName}
                      </button>
                      {client.isDemo && <SampleBadge />}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {client.companyName || "Independent client"} ·{" "}
                      {client.businessType}
                    </p>
                  </div>
                  <ClientStatusBadge status={client.status} />
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <p className="truncate">{client.email}</p>
                  {client.phone && <p>{client.phone}</p>}
                </div>

                <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-[#1e3a5f]">
                  <button
                    type="button"
                    onClick={() => setViewingClient(client)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#142b4a]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(client)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingClient(client)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingClient ? "Edit Client" : "Add New Client"}
        subtitle="All details are stored locally in your browser."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="client-fullName" className={labelClass}>
                Full Name *
              </label>
              <input
                id="client-fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => {
                  setForm({ ...form, fullName: e.target.value });
                  if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                }}
                placeholder="e.g. Hannah Gallagher"
                className={inputClass}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="client-company" className={labelClass}>
                Company Name
              </label>
              <input
                id="client-company"
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="e.g. Harborline Logistics"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-email" className={labelClass}>
                Email *
              </label>
              <input
                id="client-email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                placeholder="hannah@company.com"
                className={inputClass}
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="client-phone" className={labelClass}>
                Phone
              </label>
              <input
                id="client-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 012-3456"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="client-businessType" className={labelClass}>
                Business Type
              </label>
              <select
                id="client-businessType"
                value={form.businessType}
                onChange={(e) =>
                  setForm({ ...form, businessType: e.target.value })
                }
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
              <label htmlFor="client-status" className={labelClass}>
                Status
              </label>
              <select
                id="client-status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ClientStatus })
                }
                className={selectClass}
              >
                {CLIENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="client-notes" className={labelClass}>
              Notes
            </label>
            <textarea
              id="client-notes"
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Project scope, communication preferences, renewal dates..."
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
              {editingClient ? "Save Changes" : "Save Client"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Client Detail Modal */}
      <Modal
        open={Boolean(viewingClient)}
        onClose={() => setViewingClient(null)}
        title={viewingClient?.fullName || "Client Details"}
        subtitle={viewingClient?.companyName || "Independent client"}
        maxWidth="lg"
      >
        {viewingClient && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <ClientStatusBadge status={viewingClient.status} />
              {viewingClient.isDemo && <SampleBadge />}
              {viewingClient.sourceLeadId && (
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Converted from Lead
                </span>
              )}
            </div>

            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 dark:bg-[#071324]">
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Mail className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate">{viewingClient.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Phone className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{viewingClient.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Building2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{viewingClient.companyName || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
                <Briefcase className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{viewingClient.businessType}</span>
              </div>
            </div>

            <div>
              <h3 className={labelClass}>Notes</h3>
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-[#1e3a5f] dark:bg-[#071324] dark:text-slate-300">
                {viewingClient.notes || "No notes recorded for this client yet."}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                  Linked Follow-ups ({linkedFollowUps.length})
                </h3>
                <Link
                  href={`/follow-ups?new=1&client=${viewingClient.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Schedule follow-up
                </Link>
              </div>
              {linkedFollowUps.length === 0 ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-[#071324] dark:text-slate-400">
                  No follow-ups linked to this client yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {linkedFollowUps.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs dark:border-[#1e3a5f]"
                    >
                      <div>
                        <p
                          className={cn(
                            "font-semibold text-[#0b1f3a] dark:text-white",
                            f.completed && "line-through opacity-60"
                          )}
                        >
                          {f.title}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {f.type} · Due {formatShortDate(f.dueDate)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-semibold",
                          f.completed
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-slate-100 text-slate-600 dark:bg-[#142b4a] dark:text-slate-300"
                        )}
                      >
                        {f.completed ? "Done" : "Pending"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-between dark:border-[#1e3a5f]">
              <button
                type="button"
                onClick={() => {
                  const target = viewingClient;
                  setViewingClient(null);
                  setDeletingClient(target);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewingClient(null)}
                  className={btnSecondaryClass}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingClient;
                    setViewingClient(null);
                    openEditModal(target);
                  }}
                  className={btnPrimaryClass}
                >
                  <Pencil className="h-4 w-4" />
                  Edit Client
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingClient)}
        onClose={() => setDeletingClient(null)}
        onConfirm={() => {
          if (deletingClient) deleteClient(deletingClient.id);
        }}
        title="Delete client?"
        description={`Are you sure you want to permanently remove "${deletingClient?.fullName || ""}" from your local workspace? This action cannot be undone.`}
        confirmLabel="Delete Client"
      />
    </div>
  );
}
