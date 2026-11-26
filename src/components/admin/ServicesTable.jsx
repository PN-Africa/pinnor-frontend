"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import {
  AlertTriangle,
  ChevronDown,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldPlus,
  Trash2,
  X,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
import { pinnorAdminMutation } from "@/lib/pinnor-admin-api";

// ============================================================
// ORIGINAL DESIGN STYLES
// ============================================================

const DEFAULT_ICON = {
  icon: ShieldPlus,
  background: "bg-[#dfe3ff]",
  color: "text-[#3f4cd7]",
};

const FIELD =
  "h-[52px] w-full rounded-[10px] border border-[#cecece] bg-white px-4 text-[15px] text-[#333] outline-none focus:border-[#0cad4a]";

function isActive(status) {
  return String(status || "").toLowerCase() === "active";
}

// ============================================================
// ADD / EDIT SERVICE MODAL
// ============================================================

function ServiceModal({
  initialService,
  providers,
  onClose,
  onSaved,
}) {
  const editing = Boolean(initialService);

  const [form, setForm] = useState({
    name: initialService?.name || "",
    provider_id: initialService?.provider_id || "",
    description: initialService?.description || "",
    duration_minutes: initialService?.duration_minutes ?? 30,
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.provider_id) {
      setError("Service name and provider are required.");
      return;
    }

    const duration = Number(form.duration_minutes);

    if (!Number.isInteger(duration) || duration < 1) {
      setError("Enter a valid service duration.");
      return;
    }

    const data = {
      name: form.name.trim(),
      provider_id: form.provider_id,
      description: form.description.trim(),
      duration_minutes: duration,
    };

    setSaving(true);

    try {
      await pinnorAdminMutation({
        resource: "services",
        method: editing ? "PATCH" : "POST",
        ...(editing ? { id: initialService.id } : {}),
        data,
      });

      await onSaved();
    } catch (err) {
      setError(err.message || "Unable to save service.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-modal-title"
        className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[18px] bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="service-modal-title"
            className="text-[24px] font-bold text-[#111]"
          >
            {editing ? "Edit Service" : "Add Service"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
            className="rounded-full p-2 text-[#777] hover:bg-[#f3f3f3]"
          >
            <X className="size-5" />
          </button>
        </div>

        <p className="mt-2 text-[14px] text-[#777]">
          {editing
            ? "Update the selected healthcare service."
            : "Create a new healthcare service."}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="service-name"
              className="mb-2 block text-[15px] font-semibold text-[#333]"
            >
              Service Name *
            </label>

            <input
              id="service-name"
              required
              maxLength={120}
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Enter service name"
              className={FIELD}
            />
          </div>

          <div>
            <label
              htmlFor="service-provider"
              className="mb-2 block text-[15px] font-semibold text-[#333]"
            >
              Provider *
            </label>

            <div className="relative">
              <select
                id="service-provider"
                required
                value={form.provider_id}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    provider_id: event.target.value,
                  }))
                }
                className={`${FIELD} appearance-none pr-12`}
              >
                <option value="">Select provider</option>

                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.name}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#666]" />
            </div>
          </div>

          <div>
            <label
              htmlFor="service-description"
              className="mb-2 block text-[15px] font-semibold text-[#333]"
            >
              Description
            </label>

            <textarea
              id="service-description"
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Describe this service"
              className="w-full rounded-[10px] border border-[#cecece] bg-white p-4 text-[15px] text-[#333] outline-none focus:border-[#0cad4a]"
            />
          </div>

          <div>
            <label
              htmlFor="service-duration"
              className="mb-2 block text-[15px] font-semibold text-[#333]"
            >
              Duration (minutes) *
            </label>

            <input
              id="service-duration"
              type="number"
              min="1"
              step="1"
              required
              value={form.duration_minutes}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  duration_minutes: event.target.value,
                }))
              }
              className={FIELD}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-[14px] text-red-600"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-full border border-[#f08075] px-6 py-2.5 text-[14px] font-semibold text-[#f05247] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#0cad4a] px-6 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#099a42] disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editing
                  ? "Save Changes"
                  : "Create Service"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

// ============================================================
// CONFIRM SERVICE ACTION MODAL
// ============================================================

function ConfirmServiceActionModal({ service, action, busy, onCancel, onConfirm }) {
  if (!service || !action) return null;

  const deleting = action === "delete";
  const deactivating = action === "deactivate";
  const title = deleting
    ? "Delete Service?"
    : deactivating
      ? "Deactivate Service?"
      : "Activate Service?";
  const actionLabel = deleting
    ? "Delete Service"
    : deactivating
      ? "Deactivate Service"
      : "Activate Service";

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (!busy && event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="service-action-title"
        aria-describedby="service-action-description"
        className="w-full max-w-[480px] rounded-[18px] border border-[#d5e9dc] bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-full ${
                deleting ? "bg-red-50 text-red-600" : "bg-[#e5f8ed] text-[#0cad4a]"
              }`}
            >
              {deleting ? <Trash2 className="size-6" /> : <AlertTriangle className="size-6" />}
            </div>
            <h2 id="service-action-title" className="text-[22px] font-bold text-[#222]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close confirmation"
            onClick={onCancel}
            disabled={busy}
            className="rounded-full p-2 text-[#777] hover:bg-[#f3f3f3] disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <p id="service-action-description" className="mt-5 text-[14px] leading-6 text-[#555]">
          {deleting
            ? <>Are you sure you want to permanently delete <strong className="text-[#222]">{service.name}</strong>? This action cannot be undone and may affect associated appointments.</>
            : deactivating
              ? <>Are you sure you want to deactivate <strong className="text-[#222]">{service.name}</strong>? Patients will no longer be able to select this service for new bookings while it is inactive.</>
              : <>Are you sure you want to activate <strong className="text-[#222]">{service.name}</strong>? It will become available for new bookings when eligible slots are published.</>}
        </p>

        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-full border border-[#b9dec8] bg-white px-6 py-2.5 text-[14px] font-semibold text-[#0cad4a] hover:bg-[#f2fbf5] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-full px-6 py-2.5 text-[14px] font-semibold text-white disabled:opacity-50 ${
              deleting
                ? "bg-red-600 hover:bg-red-700"
                : "bg-[#0cad4a] hover:bg-[#099a42]"
            }`}
          >
            {busy ? "Please wait..." : actionLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

// ============================================================
// MAIN SERVICES TABLE
// ============================================================

export default function ServicesTable() {
  const {
    services: liveServices = [],
    providers: liveProviders = [],
    loading: liveLoading,
    errors: liveErrors = {},
    refresh,
  } = usePinnorAdminData({
  includeInactiveServices: true,
});

  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  // ==========================================================
  // LIVE SERVICES AND PROVIDERS
  // ==========================================================

  const providerById = useMemo(
    () =>
      new Map(
        liveProviders.map((provider) => [
          provider.id,
          provider.name,
        ])
      ),
    [liveProviders]
  );

  const services = useMemo(
    () =>
      liveServices
        .filter((service) => service?.id)
        .map((service) => ({
          ...service,
          name: String(service.name || "Unnamed Service"),
          status: String(service.status || "Unknown"),
          providerName:
            providerById.get(service.provider_id) ||
            "Unknown provider",
        })),
    [liveServices, providerById]
  );

  const providers = useMemo(
    () =>
      [...liveProviders].sort((a, b) =>
        String(a.name || "").localeCompare(
          String(b.name || "")
        )
      ),
    [liveProviders]
  );

  // ==========================================================
  // SEARCH AND PROVIDER FILTER
  // ==========================================================

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesSearch =
        !query ||
        service.name.toLowerCase().includes(query) ||
        service.providerName.toLowerCase().includes(query) ||
        String(service.description || "")
          .toLowerCase()
          .includes(query);

      const matchesProvider =
        providerFilter === "all" ||
        service.provider_id === providerFilter;

      return matchesSearch && matchesProvider;
    });
  }, [services, search, providerFilter]);

  // ==========================================================
  // MODAL CONTROLS
  // ==========================================================

  function openEditModal(service) {
    setActionError("");
    setEditingService(service);
    setModalOpen(true);
  }

  function closeModal() {
    setEditingService(null);
    setModalOpen(false);
  }

  async function handleSaved() {
    await refresh();
    closeModal();
  }

  // ==========================================================
  // CONFIRM BEFORE CHANGING STATUS OR DELETING
  // ==========================================================

  function requestStatusToggle(service) {
    if (busyId || pendingAction) return;
    setActionError("");
    setPendingAction({
      service,
      action: isActive(service.status) ? "deactivate" : "activate",
    });
  }

  function requestDelete(service) {
    if (busyId || pendingAction) return;
    setActionError("");
    setPendingAction({ service, action: "delete" });
  }

  async function confirmServiceAction() {
    if (!pendingAction || busyId) return;

    const { service, action } = pendingAction;
    setActionError("");
    setBusyId(service.id);

    try {
      if (action === "delete") {
        await pinnorAdminMutation({
          resource: "services",
          method: "DELETE",
          id: service.id,
        });
      } else {
  const nextStatus =
    action === "deactivate" ? "inactive" : "active";

  await pinnorAdminMutation({
    resource: "services",
    method: "PATCH",
    id: String(service.id),
    action: "status",
    data: {
      status: nextStatus,
    },
  });
}

      setPendingAction(null);
      await refresh();
    } catch (err) {
      setActionError(
        err?.message ||
          (action === "delete"
            ? "Unable to delete service."
            : "Unable to update service status.")
      );
      // Close the dialog on failure; display the error above the table.
      setPendingAction(null);
    } finally {
      setBusyId(null);
    }
  }

  // ==========================================================
  // USER INTERFACE - ORIGINAL DESIGN
  // ==========================================================

  return (
    <div className="w-full">
      {/* PAGE HEADING */}

      <div className="flex flex-col gap-[14px] sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[34px] font-bold leading-none tracking-[-0.5px] text-black">
            Services
          </h1>

          <p className="mt-3 text-[18px] tracking-[0.03em] text-[#3f3f3f]">
            Manage healthcare services and specialties
          </p>
        </div>

        {/* ADD SERVICE */}

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/providers/select?mode=service"
            className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[9px] border border-[#08ae4d] px-5 text-[14px] font-semibold text-[#08ae4d]"
          >
            Provider Workflow
          </Link>

          <Link
            href="/admin/providers/new?mode=service"
            className="inline-flex h-[46px] items-center justify-center gap-2 rounded-[9px] bg-[#08ae4d] px-6 text-[16px] font-semibold text-white hover:bg-[#079944]"
          >
            <Plus className="size-5" />
            Add Service
          </Link>
        </div>
      </div>

      {/* LIVE DATA STATUS */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#d5e9dc] bg-[#f7fcf9] px-4 py-3">
        <p className="text-[13px] text-[#567462]">
          {liveLoading
            ? "Loading live services"
            : `${services.length} live service(s) from the Pinnor backend`}
        </p>

        <button
          type="button"
          onClick={refresh}
          disabled={liveLoading || Boolean(busyId)}
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0cad4a] disabled:opacity-50"
        >
          <RefreshCw className="size-4" />
          Refresh Live Data
        </button>
      </div>

      {liveErrors.services && (
        <div
          role="alert"
          className="mt-3 rounded-[9px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
        >
          Live services couldn't load: {liveErrors.services}
          <button
            type="button"
            onClick={refresh}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-3 rounded-[9px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
        >
          {actionError}
        </div>
      )}

      {/* SEARCH AND PROVIDER FILTER */}

      <div className="mt-[38px] grid gap-[14px] xl:grid-cols-[455px_310px] xl:justify-between">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#777]"
            strokeWidth={1.8}
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by service or provider..."
            aria-label="Search services"
            className="h-[56px] w-full rounded-[10px] border border-[#cecece] bg-white pl-12 pr-4 text-[15px] text-black outline-none placeholder:text-[#777] focus:border-[#0cad4a]"
          />
        </div>

        <div className="relative">
          <select
            value={providerFilter}
            onChange={(event) =>
              setProviderFilter(event.target.value)
            }
            aria-label="Filter by provider"
            className="h-[56px] w-full appearance-none rounded-[10px] border border-[#cecece] bg-white px-5 pr-12 text-[16px] text-[#555] outline-none focus:border-[#0cad4a]"
          >
            <option value="all">All Providers</option>

            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.name}
              </option>
            ))}
          </select>

          <ChevronDown
            className="pointer-events-none absolute right-5 top-1/2 size-4 -translate-y-1/2 text-[#666]"
            strokeWidth={2}
          />
        </div>
      </div>

      {/* ORIGINAL THREE-COLUMN TABLE */}

      <div className="mt-[38px] overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white px-4">
        <div className="overflow-x-auto">
          <div className="min-w-[600px]">

            {/* TABLE HEADER */}

            <div className="grid grid-cols-[1.35fr_1fr_140px] items-center border-b border-[#c8c8c8] px-2 py-[18px]">
              <p className="text-[15px] font-bold text-[#333]">
                Service
              </p>

              <p className="text-[15px] font-bold text-[#333]">
                Provider
              </p>

              <p className="text-[15px] font-bold text-[#333]">
                Status
              </p>
            </div>

            {/* TABLE ROWS */}

            {filteredServices.map((service) => {
              const style = DEFAULT_ICON;
              const Icon = style.icon;
              const active = isActive(service.status);
              const busy = busyId === service.id;
              const anotherActionRunning =
                busyId !== null && !busy;

              return (
                <div
                  key={service.id}
                  className="grid min-h-[92px] grid-cols-[1.35fr_1fr_140px] items-center border-b border-[#c8c8c8] px-2 last:border-b-0"
                >
                  {/* SERVICE */}

                  <div className="flex items-center gap-3 py-3">
                    <div
                      className={`flex size-[54px] shrink-0 items-center justify-center rounded-full ${style.background}`}
                    >
                      <Icon
                        className={`size-6 ${style.color}`}
                        strokeWidth={1.8}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[16px] font-semibold text-[#333]">
                        {service.name}
                      </p>

                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => openEditModal(service)}
                        className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#0cad4a] hover:underline disabled:opacity-50"
                      >
                        <Pencil className="size-3" />
                        Edit Service
                      </button>

                      {service.description && (
                        <p className="mt-1 line-clamp-1 text-[12px] text-[#888]">
                          {service.description}
                        </p>
                      )}

                      <p className="mt-1 text-[12px] text-[#888]">
                        {Number.isFinite(
                          Number(service.duration_minutes)
                        ) && service.duration_minutes
                          ? `${service.duration_minutes} min`
                          : ""}
                      </p>
                    </div>
                  </div>

                  {/* PROVIDER */}

                  <p className="px-2 text-[15px] text-[#666]">
                    {service.providerName}
                  </p>

                  {/* STATUS */}

                  <div className="flex flex-col items-start gap-1.5 py-3">
                    <span
                      className={`inline-flex min-w-[88px] items-center justify-center rounded-full px-4 py-1.5 text-[14px] font-medium ${
                        active
                          ? "bg-[#d7f7e2] text-[#08a94c]"
                          : "bg-[#ffe7e7] text-[#cf4242]"
                      }`}
                    >
                      {service.status}
                    </span>

                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() =>
                        requestStatusToggle(service)
                      }
                      className="text-[12px] text-[#777] hover:text-[#0cad4a] hover:underline disabled:opacity-50"
                    >
                      {busy
                        ? "Updating..."
                        : active
                          ? "Deactivate"
                          : "Activate"}
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => requestDelete(service)}
                      className="inline-flex items-center gap-1 text-[12px] text-red-500 hover:underline disabled:opacity-50"
                    >
                      {busy ? (
                        "Please wait..."
                      ) : (
                        <>
                          <Trash2 className="size-3" />
                          Delete
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}

            {/* EMPTY STATE */}

            {!liveLoading && filteredServices.length === 0 && (
              <div className="px-6 py-16 text-center">
                <p className="text-[18px] font-semibold text-black">
                  No services found
                </p>

                <p className="mt-2 text-[14px] text-[#777]">
                  Try changing your search or provider filter.
                </p>
              </div>
            )}

            {liveLoading && (
              <div className="px-6 py-16 text-center text-[14px] text-[#777]">
                Loading live services...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CONFIRM DELETE / DEACTIVATE / ACTIVATE */}
      {pendingAction && (
        <ConfirmServiceActionModal
          service={pendingAction.service}
          action={pendingAction.action}
          busy={Boolean(busyId)}
          onCancel={() => {
            if (!busyId) setPendingAction(null);
          }}
          onConfirm={confirmServiceAction}
        />
      )}

      {/* ADD / EDIT MODAL */}

      {modalOpen && (
        <ServiceModal
          key={editingService?.id || "new-service"}
          initialService={editingService}
          providers={providers}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
