"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
import { pinnorAdminMutation } from "@/lib/pinnor-admin-api";
import {
  Building2,
  ChevronDown,
  Plus,
  Pencil,
  Power,
  RefreshCw,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";

function getInitials(name) {
  return String(name || "Provider")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function isProviderActive(status) {
  return String(status || "").trim().toLowerCase() === "active";
}

function StatusBadge({ status }) {
  const normalized = String(status || "active").toLowerCase();
  const active = normalized === "active";

  return (
    <span
      className={`inline-flex min-w-[78px] items-center justify-center rounded-full px-3 py-1.5 text-[13px] font-medium shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)] ${active
          ? "bg-[#d7f7e2] text-[#08a94c]"
          : "bg-[#fff0dd] text-[#c78725]"
        }`}
    >
      {String(status || "Active").replace(/^./, (letter) => letter.toUpperCase())}
    </span>
  );
}

function ProviderAvatar({ item }) {
  if (item.facility) {
    return (
      <div className="flex size-[50px] shrink-0 items-center justify-center rounded-full bg-[#ffe2b8] text-[#d28b25]">
        <Building2 className="size-6" strokeWidth={1.7} aria-hidden="true" />
      </div>
    );
  }

  if (item.image) {
    return (
      <div className="size-[50px] shrink-0 overflow-hidden rounded-full bg-[#eeeeee]">
        <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
      </div>
    );
  }

  return (
    <div className="flex size-[50px] shrink-0 items-center justify-center rounded-full bg-[#e1f9eb] text-[15px] font-bold text-[#317257]">
      {getInitials(item.name)}
    </div>
  );
}

function toLiveProviderRow(provider) {
  return {
    id: provider.id,
    name: provider.name || "Unnamed Provider",
    subtitle: "Live API · Healthcare Provider",
    type: "Healthcare Provider",
    speciality: provider.specialty || provider.speciality || "",
    bio: provider.bio || "",
    description: provider.description || "",
    email: provider.email || "",
    phone: provider.phone || "",
    address: provider.address || "",
    website: provider.website || "",
    latitude: provider.latitude ?? null,
    longitude: provider.longitude ?? null,
    location: provider.address || provider.location || "",
    status: provider.status || "active",
    image: provider.image_url || provider.image || null,
    facility: false,
    source: "live",
  };
}

export default function ProvidersTable() {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("all");
  const [deletingId, setDeletingId] = useState(null);
  const [statusBusyId, setStatusBusyId] = useState(null);
  const [providerStatusToConfirm, setProviderStatusToConfirm] = useState(null);
  const cancelStatusRef = useRef(null);
  const [editingProvider, setEditingProvider] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [editDetailsSaved, setEditDetailsSaved] = useState(false);
  const [editPhase, setEditPhase] = useState("");
  const editFileInputRef = useRef(null);

  // Release each browser preview when it is replaced or the modal closes.
  useEffect(() => {
    return () => {
      if (editImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(editImagePreview);
      }
    };
  }, [editImagePreview]);
  const [editForm, setEditForm] = useState({
    name: "", specialty: "", bio: "", email: "", phone: "",
    address: "", description: "", website: "", latitude: "", longitude: "",
  });
  const [providerToDelete, setProviderToDelete] = useState(null);
  const cancelDeleteRef = useRef(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const {
    providers: liveProviders = [],
    loading: liveLoading,
    errors: liveErrors = {},
    refresh,
  } = usePinnorAdminData({
    includeInactiveProviders: true,
  });

  // Royal Medical Center is a fixed, display-only MVP facility.
  // It is not a backend provider or a facility CRUD record.
  const records = useMemo(() => {
    const providerRows = liveProviders
      .filter((provider) => provider?.id)
      .map(toLiveProviderRow);

    return [
      {
        id: "pinnor-mvp-royal-medical-center",
        name: "Royal Medical Center",
        subtitle: "Primary facility·",
        type: "Facility",
        speciality: "—",
        bio: "",
        email: "",
        phone: "",
        location: "",
        status: "",
        image: null,
        facility: true,
        source: "static",
      },
      ...providerRows,
    ];
  }, [liveProviders]);

  const providerCount = records.filter((item) => !item.facility).length;
  const facilityCount = 1;

  const tabs = [
    { id: "all", label: `All (${providerCount + facilityCount})` },
    { id: "providers", label: `Providers (${providerCount})` },
    { id: "facilities", label: `Facilities (${facilityCount})` },
  ];

  const locations = useMemo(() => {
    return [...new Set(records.map((item) => item.location).filter(Boolean))].sort();
  }, [records]);

  const filteredProviders = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return records.filter((item) => {
      const matchesSearch =
        !searchValue ||
        item.name.toLowerCase().includes(searchValue) ||
        item.speciality.toLowerCase().includes(searchValue) ||
        item.type.toLowerCase().includes(searchValue) ||
        item.location.toLowerCase().includes(searchValue);

      const matchesTab =
        activeTab === "all" ||
        (activeTab === "providers" && item.type === "Healthcare Provider") ||
        (activeTab === "facilities" && item.type === "Facility");

      const matchesLocation = location === "all" || item.location === location;

      return matchesSearch && matchesTab && matchesLocation;
    });
  }, [records, activeTab, search, location]);

  useEffect(() => {
    if (!providerToDelete) return;

    cancelDeleteRef.current?.focus();

    function onEscape(event) {
      if (event.key === "Escape" && deletingId === null) {
        setProviderToDelete(null);
      }
    }

    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [providerToDelete, deletingId]);

  function requestEdit(provider) {
    if (deletingId !== null || editSaving || statusBusyId !== null) return;
    setActionError("");
    setActionSuccess("");
    setEditError("");
    setEditImageFile(null);
    setEditImagePreview("");
    setEditDetailsSaved(false);
    setEditPhase("");
    setEditForm({
      name: provider.name,
      specialty: provider.speciality,
      bio: provider.bio,
      email: provider.email,
      phone: provider.phone,
      address: provider.address || "",
      description: provider.description || "",
      website: provider.website || "",
      latitude: provider.latitude == null ? "" : String(provider.latitude),
      longitude: provider.longitude == null ? "" : String(provider.longitude),
    });
    setEditingProvider(provider);
  }

  function cancelEdit() {
    if (editSaving) return;
    setEditingProvider(null);
    setEditImageFile(null);
    setEditImagePreview("");
    setEditDetailsSaved(false);
    setEditPhase("");
    setEditError("");
  }

  function chooseEditImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setEditError("Choose a JPG or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > 2 * 1024 * 1024) {
      setEditError("Choose an image between 1 byte and 2 MB.");
      event.target.value = "";
      return;
    }

    setEditImageFile(file);
    setEditImagePreview(URL.createObjectURL(file));
    setEditError("");
    event.target.value = "";
  }

  async function uploadEditImage(providerId, imageFile) {
    const data = new FormData();
    data.append("image", imageFile, imageFile.name);

    const response = await fetch(
      `/api/pinnor/admin/providers/${encodeURIComponent(providerId)}/image`,
      {
        method: "POST",
        body: data,
        credentials: "same-origin",
        cache: "no-store",
      }
    );

    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true) {
      throw new Error(
        result?.message ||
        result?.error ||
        `Image upload failed (HTTP ${response.status}).`
      );
    }

    return result;
  }

  async function submitEdit(event) {
    event.preventDefault();
    if (!editingProvider || editSaving) return;
    const name = editForm.name.trim();
    const specialty = editForm.specialty.trim();
    const email = editForm.email.trim();
    const phone = editForm.phone.trim();
    if (!name || !specialty) {
      setEditError("Provider name and specialty are required.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEditError("Enter a valid email address.");
      return;
    }
    const websiteInput = editForm.website.trim();
    let website = null;
    if (websiteInput) {
      try {
        const parsed = new URL(websiteInput);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Unsupported URL protocol");
        }
        website = parsed.href;
      } catch {
        setEditError("Enter a valid website URL starting with https:// or http://.");
        return;
      }
    }

    const latitudeInput = editForm.latitude.trim();
    const longitudeInput = editForm.longitude.trim();
    if (Boolean(latitudeInput) !== Boolean(longitudeInput)) {
      setEditError("Enter both latitude and longitude, or leave both blank.");
      return;
    }
    const latitude = latitudeInput === "" ? null : Number(latitudeInput);
    const longitude = longitudeInput === "" ? null : Number(longitudeInput);
    if (
      (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))
    ) {
      setEditError("Latitude must be between -90 and 90, and longitude between -180 and 180.");
      return;
    }

    setEditError("");
    setEditSaving(true);
    let currentPhase = "details";
    let detailsSavedThisAttempt = editDetailsSaved;
    try {
      const data = {
        name,
        specialty,
        bio: editForm.bio.trim() || null,
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        address: editForm.address.trim() || null,
        description: editForm.description.trim() || null,
        website,
        latitude,
        longitude,
      };
      // On upload retry, do not repeat an already successful details update.
      if (!editDetailsSaved) {
        setEditPhase("details");
        await pinnorAdminMutation({
          resource: "providers",
          method: "PATCH",
          id: String(editingProvider.id),
          data,
        });
        setEditDetailsSaved(true);
        detailsSavedThisAttempt = true;
      }

      if (editImageFile) {
        currentPhase = "image";
        setEditPhase("image");
        await uploadEditImage(String(editingProvider.id), editImageFile);
      }

      setEditPhase("");
      setEditingProvider(null);
      setEditImageFile(null);
      setEditImagePreview("");
      setEditDetailsSaved(false);
      setActionSuccess(
        `Provider "${name}" updated successfully${editImageFile ? " with profile picture" : ""}.`
      );
      try { await refresh(); } catch { /* Data was saved; allow a manual refresh. */ }
    } catch (error) {
      if (currentPhase === "image" && detailsSavedThisAttempt) {
        setEditError(
          `Provider details were saved, but the picture upload failed: ${error?.message || "Unknown error."} ` +
          "You can retry saving to upload the picture without repeating the details update."
        );
        // Refresh the table while keeping the modal and selected image available for retry.
        try { await refresh(); } catch { /* Do not hide upload error. */ }
      } else {
        setEditError(error?.message || "Unable to update provider.");
      }
    } finally {
      setEditPhase("");
      setEditSaving(false);
    }
  }

  function requestDelete(provider) {
    if (deletingId !== null || statusBusyId !== null) return;
    setActionError("");
    setActionSuccess("");
    setProviderToDelete(provider);
  }

  function cancelDelete() {
    if (deletingId !== null || statusBusyId !== null) return;
    setProviderToDelete(null);
  }

  async function confirmDelete() {
    if (!providerToDelete || deletingId !== null || statusBusyId !== null) return;

    const provider = providerToDelete;
    setActionError("");
    setActionSuccess("");
    setDeletingId(provider.id);

    try {
      await pinnorAdminMutation({
        resource: "providers",
        method: "DELETE",
        id: String(provider.id),
      });

      setProviderToDelete(null);
      setActionSuccess(`Provider "${provider.name}" was deleted successfully.`);
      await refresh();
    } catch (error) {
      setActionError(error?.message || "Unable to delete provider.");
      // Leave the dialog open so the error is visible and can be retried.
    } finally {
      setDeletingId(null);
    }
  }

  function requestProviderStatusChange(provider) {
    if (deletingId !== null || editSaving || statusBusyId !== null || editingProvider || providerToDelete) return;
    setActionError("");
    setActionSuccess("");
    setProviderStatusToConfirm(provider);
  }

  function cancelProviderStatusChange() {
    if (statusBusyId !== null) return;
    setProviderStatusToConfirm(null);
  }

  async function confirmProviderStatusChange() {
    if (!providerStatusToConfirm || statusBusyId !== null || deletingId !== null || editSaving) return;
    const provider = providerStatusToConfirm;
    const nextStatus = isProviderActive(provider.status) ? "inactive" : "active";
    setActionError("");
    setActionSuccess("");
    setStatusBusyId(provider.id);
    try {
      const result = await pinnorAdminMutation({
        resource: "providers",
        method: "PATCH",
        id: String(provider.id),
        action: "status",
        data: { status: nextStatus },
      });
      if (result?.success === false) {
        throw new Error(result.message || result.error || "Backend rejected the status update.");
      }
      setProviderStatusToConfirm(null);
      setActionSuccess(`Provider "${provider.name}" ${nextStatus === "active" ? "activated" : "deactivated"} successfully.`);
      refresh();
    } catch (error) {
      setActionError(error?.message || "Unable to update provider status.");
      // Keep the confirmation visible so the admin can see the error or retry.
    } finally {
      setStatusBusyId(null);
    }
  }

  useEffect(() => {
    if (!providerStatusToConfirm) return;
    cancelStatusRef.current?.focus();
    function onEscape(event) {
      if (event.key === "Escape" && statusBusyId === null) {
        setProviderStatusToConfirm(null);
      }
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [providerStatusToConfirm, statusBusyId]);

  return (
    <div className="w-full">
      <div className="flex flex-col gap-[23px] lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.5px] text-black">
            Providers / Facility
          </h1>
          <p className="mt-1 text-[17px] leading-6 tracking-[0.02em] text-[#3f3f3f]">
            Manage healthcare providers at Royal Medical Center
          </p>
        </div>
        <Link
          href="/admin/providers/new"
          className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#08ae4d] px-7 text-[16px] font-semibold text-white transition hover:bg-[#079944]"
        >
          <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
          Add Provider
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#d5e9dc] bg-[#f7fcf9] px-4 py-3">
        <p className="text-[13px] text-[#567462]">
          {liveLoading ? "Loading live providers..." : `${providerCount} live provider(s)`}
          <span className="ml-2 text-[#777]">
          </span>
        </p>
        <button
          type="button"
          onClick={() => refresh()}
          disabled={liveLoading || deletingId !== null || editSaving || statusBusyId !== null}
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0cad4a] disabled:opacity-50"
        >
          <RefreshCw className="size-4" />
          Refresh Live Data
        </button>
      </div>

      {liveErrors.providers && (
        <div role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-[13px] text-red-600">
          Live providers couldn't load: {liveErrors.providers}
          <button type="button" onClick={() => refresh()} className="ml-3 font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {actionError && (
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div role="status" className="mt-4 rounded-lg border border-[#d5e9dc] bg-[#f7fcf9] p-4 text-[13px] text-[#27683e]">
          {actionSuccess}
        </div>
      )}

      {liveLoading && (
        <p className="mt-4 text-[13px] text-[#777]">Loading live providers...</p>
      )}

      <div className="mt-[28px] flex flex-wrap items-center gap-7">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-w-[132px] rounded-[14px] px-5 py-3 text-[15px] font-semibold transition ${active
                  ? "bg-[#d8f7e4] text-[#08a94c] underline decoration-2 underline-offset-2"
                  : "bg-transparent text-[#2d2d2d]"
                }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-[23px] grid gap-[23px] xl:grid-cols-[minmax(320px,420px)_220px] xl:justify-between">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#777]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search providers or Royal Medical Center"
            aria-label="Search providers and facility"
            className="h-[52px] w-full rounded-[10px] border border-[#cecece] bg-white pl-12 pr-4 text-[15px] text-black outline-none placeholder:text-[#777] focus:border-[#0cad4a]"
          />
        </div>
        <div className="relative">
          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            aria-label="Filter by location"
            className="h-[52px] w-full appearance-none rounded-[10px] border border-[#cecece] bg-white px-4 pr-11 text-[15px] text-[#555] outline-none focus:border-[#0cad4a]"
          >
            <option value="all">All Locations</option>
            {locations.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#666]"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="mt-[42px] overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] table-fixed border-collapse">
            <colgroup>
              <col className="w-[27%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[12%]" />
              <col className="w-[10%]" />
              <col className="w-[15%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-[#c5c5c5]">
                <th className="px-4 py-4 text-left text-[15px] font-bold text-[#333]">Name</th>
                <th className="px-3 py-4 text-left text-[15px] font-bold text-[#333]">Type</th>
                <th className="px-3 py-4 text-left text-[15px] font-bold text-[#333]">Speciality / Service</th>
                <th className="px-3 py-4 text-left text-[15px] font-bold text-[#333]">Location</th>
                <th className="px-3 py-4 text-left text-[15px] font-bold text-[#333]">Status</th>
                <th className="px-3 py-4 text-left text-[15px] font-bold text-[#333]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProviders.map((item) => (
                <tr key={item.id} className="border-b border-[#c8c8c8] last:border-b-0">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <ProviderAvatar item={item} />
                      <div className="min-w-0">
                        <p className="text-[15px] font-bold leading-5 text-[#333]">{item.name}</p>
                        <p className="mt-0.5 text-[14px] leading-5 text-[#666]">{item.subtitle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-[15px] leading-5 text-[#666]">{item.type}</td>
                  <td className="px-3 py-4 text-[15px] leading-5 text-[#666]">{item.speciality || "—"}</td>
                  <td className="px-3 py-4 text-[15px] leading-5 text-[#666]">{item.location || "—"}</td>
                  <td className="px-3 py-4">
                    {item.facility ? (
                      <span className="inline-flex rounded-full bg-[#e1f9eb] px-3 py-1.5 text-[12px] font-medium text-[#317257]">
                        Facility
                      </span>
                    ) : (
                      <StatusBadge status={item.status} />
                    )}
                  </td>
                  <td className="px-3 py-4">
                    {item.facility ? (
                      <span className="text-[12px] text-[#777]"></span>
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <button
                          type="button"
                          onClick={() => requestEdit(item)}
                          disabled={deletingId !== null || editSaving || liveLoading || statusBusyId !== null || providerStatusToConfirm !== null}
                          aria-label={`Edit provider ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-[12px] font-semibold text-[#0cad4a] hover:bg-[#e8f9ee] disabled:opacity-50"
                        >
                          <Pencil className="size-4" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => requestProviderStatusChange(item)}
                          disabled={deletingId !== null || editSaving || liveLoading || statusBusyId !== null || providerStatusToConfirm !== null}
                          aria-label={`${isProviderActive(item.status) ? "Deactivate" : "Activate"} provider ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-[12px] font-semibold text-[#666] hover:bg-[#f1f7f3] disabled:opacity-50"
                        >
                          <Power className="size-4" />
                          {statusBusyId === item.id
                            ? "Updating..."
                            : isProviderActive(item.status) ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => requestDelete(item)}
                          disabled={deletingId !== null || editSaving || liveLoading || statusBusyId !== null || providerStatusToConfirm !== null}
                          aria-label={`Delete provider ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-[12px] font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 className="size-4" />
                          {deletingId === item.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredProviders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <p className="text-[18px] font-semibold text-black">
                      {liveLoading ? "Loading providers..." : "No providers found"}
                    </p>
                    <p className="mt-2 text-[14px] text-[#777]">
                      No records match your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PINNOR EDIT PROVIDER MODAL */}
      {editingProvider && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111]/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) cancelEdit();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-provider-title"
            className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[20px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="edit-provider-title" className="text-[24px] font-bold text-[#171717]">
                Edit Healthcare Provider
              </h2>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={editSaving}
                aria-label="Close edit provider form"
                className="rounded-full p-2 text-[#777] hover:bg-[#f4f4f4] disabled:opacity-40"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-2 text-[13px] text-[#777]">
              Update provider details, location and profile picture. JPG or PNG, maximum 2 MB.
            </p>
            <form onSubmit={submitEdit} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-[14px] font-semibold text-[#333]">
                  Profile Picture
                </label>
                <div className="flex items-center gap-4 rounded-[12px] border border-[#d5e9dc] bg-[#f7fcf9] p-3">
                  <div className="flex size-[88px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#e1f9eb] text-[20px] font-bold text-[#317257]">
                    {editImagePreview || editingProvider.image ? (
                      <img
                        src={editImagePreview || editingProvider.image}
                        alt={`${editingProvider.name} profile preview`}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      getInitials(editingProvider.name)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <input
                      ref={editFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                      onChange={chooseEditImage}
                      disabled={editSaving}
                      className="hidden"
                      aria-label="Choose provider profile picture"
                    />
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      disabled={editSaving}
                      className="rounded-lg border border-[#0cad4a] bg-white px-4 py-2 text-[13px] font-semibold text-[#0cad4a] hover:bg-[#e8f9ee] disabled:opacity-50"
                    >
                      {editingProvider.image || editImageFile ? "Change Photo" : "Upload Photo"}
                    </button>
                    <p className="mt-2 text-[12px] leading-5 text-[#777]">
                      {editImageFile ? editImageFile.name : "JPG or PNG (max 2 MB)"}
                    </p>
                    {editImageFile && (
                      <button
                        type="button"
                        disabled={editSaving}
                        onClick={() => { setEditImageFile(null); setEditImagePreview(""); }}
                        className="mt-1 text-[12px] font-medium text-red-600 hover:underline disabled:opacity-50"
                      >
                        Discard selected photo
                      </button>
                    )}
                  </div>
                </div>
              </div>
              {[
                { key: "name", label: "Provider name", required: true },
                { key: "specialty", label: "Specialty", required: true },
                { key: "email", label: "Email", type: "email" },
                { key: "phone", label: "Phone", type: "tel" },
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`edit-${field.key}`} className="mb-2 block text-[14px] font-semibold text-[#333]">
                    {field.label}{field.required ? " *" : ""}
                  </label>
                  <input
                    id={`edit-${field.key}`}
                    type={field.type || "text"}
                    required={Boolean(field.required)}
                    value={editForm[field.key]}
                    onChange={(event) => setEditForm((current) => ({ ...current, [field.key]: event.target.value }))}
                    disabled={editSaving}
                    className="h-[48px] w-full rounded-[10px] border border-[#cecece] bg-white px-4 text-[14px] text-[#333] outline-none focus:border-[#0cad4a] disabled:opacity-50"
                  />
                </div>
              ))}
              <div>
                <label htmlFor="edit-bio" className="mb-2 block text-[14px] font-semibold text-[#333]">
                  Bio / Description
                </label>
                <textarea
                  id="edit-bio"
                  rows={4}
                  maxLength={2000}
                  value={editForm.bio}
                  onChange={(event) => setEditForm((current) => ({ ...current, bio: event.target.value }))}
                  disabled={editSaving}
                  className="w-full rounded-[10px] border border-[#cecece] p-4 text-[14px] text-[#333] outline-none focus:border-[#0cad4a] disabled:opacity-50"
                />
              </div>
              <div className="border-t border-[#e5e5e5] pt-5">
                <h3 className="mb-4 text-[16px] font-bold text-[#222]">Contact &amp; Location</h3>
                <div className="space-y-4">
                  {[
                    { key: "address", label: "Full address", placeholder: "Street, city, state, Nigeria" },
                    { key: "website", label: "Website (optional)", placeholder: "https://example.com", type: "url" },
                    { key: "latitude", label: "Latitude (optional)", placeholder: "6.5244", type: "number", min: -90, max: 90, step: "any" },
                    { key: "longitude", label: "Longitude (optional)", placeholder: "3.3792", type: "number", min: -180, max: 180, step: "any" },
                  ].map((field) => (
                    <div key={field.key}>
                      <label htmlFor={`edit-${field.key}`} className="mb-2 block text-[14px] font-semibold text-[#333]">
                        {field.label}
                      </label>
                      <input
                        id={`edit-${field.key}`}
                        type={field.type || "text"}
                        placeholder={field.placeholder}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={editForm[field.key]}
                        onChange={(event) => setEditForm((current) => ({ ...current, [field.key]: event.target.value }))}
                        disabled={editSaving}
                        className="h-[48px] w-full rounded-[10px] border border-[#cecece] bg-white px-4 text-[14px] text-[#333] outline-none focus:border-[#0cad4a] disabled:opacity-50"
                      />
                    </div>
                  ))}
                  <div>
                    <label htmlFor="edit-description" className="mb-2 block text-[14px] font-semibold text-[#333]">
                      Additional description
                    </label>
                    <textarea
                      id="edit-description"
                      rows={3}
                      maxLength={2000}
                      value={editForm.description}
                      onChange={(event) => setEditForm((current) => ({ ...current, description: event.target.value }))}
                      disabled={editSaving}
                      className="w-full rounded-[10px] border border-[#cecece] p-4 text-[14px] text-[#333] outline-none focus:border-[#0cad4a] disabled:opacity-50"
                    />
                  </div>
                  <p className="text-[12px] leading-5 text-[#777]">
                    Coordinates are optional and must identify the provider's actual location. Both coordinates are required if either is entered.
                  </p>
                </div>
              </div>
              {editDetailsSaved && (
                <p className="rounded-lg border border-[#d5e9dc] bg-[#f7fcf9] p-3 text-[12px] text-[#27683e]">
                  Provider details have been saved. This retry only uploads the selected picture; to change other details, reopen Edit afterward.
                </p>
              )}
              {editError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-700">
                  {editError}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={editSaving}
                  className="min-h-[46px] rounded-full border border-[#cbd4ce] px-6 text-[14px] font-semibold text-[#45554a] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="min-h-[46px] rounded-full bg-[#0cad4a] px-6 text-[14px] font-semibold text-white hover:bg-[#099a42] disabled:opacity-50"
                >
                  {editSaving
                    ? editPhase === "image" ? "Uploading Photo..." : "Saving..."
                    : editDetailsSaved ? "Retry Photo Upload" : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* PINNOR ACTIVATE / DEACTIVATE CONFIRMATION MODAL */}
      {providerStatusToConfirm && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#111]/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) cancelProviderStatusChange();
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="status-provider-title"
            aria-describedby="status-provider-description"
            className="w-full max-w-[480px] rounded-[20px] border border-[#d5e9dc] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex size-[56px] shrink-0 items-center justify-center rounded-full bg-[#e5f8ed] text-[#0cad4a]">
                <Power className="size-7" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={cancelProviderStatusChange}
                disabled={statusBusyId !== null}
                aria-label="Close status confirmation"
                className="rounded-full p-2 text-[#777] hover:bg-[#f4f4f4] disabled:opacity-40"
              >
                <X className="size-5" />
              </button>
            </div>

            <h2 id="status-provider-title" className="mt-5 text-[24px] font-bold text-[#171717]">
              {isProviderActive(providerStatusToConfirm.status)
                ? "Deactivate Healthcare Provider?"
                : "Activate Healthcare Provider?"}
            </h2>
            <p id="status-provider-description" className="mt-3 text-[14px] leading-6 text-[#666]">
              {isProviderActive(providerStatusToConfirm.status) ? (
                <>
                  Are you sure you want to deactivate <strong className="text-[#222]">{providerStatusToConfirm.name}</strong>?
                  {" "}They will no longer appear in the public provider directory, but will remain visible to Admins for reactivation.
                </>
              ) : (
                <>
                  Are you sure you want to activate <strong className="text-[#222]">{providerStatusToConfirm.name}</strong>?
                  {" "}They will become visible in the public provider directory again.
                </>
              )}
            </p>

            {actionError && (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-700">
                {actionError}
              </p>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelStatusRef}
                type="button"
                onClick={cancelProviderStatusChange}
                disabled={statusBusyId !== null}
                className="min-h-[46px] rounded-full border border-[#cbd4ce] px-6 text-[14px] font-semibold text-[#45554a] hover:bg-[#f5f8f6] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmProviderStatusChange}
                disabled={statusBusyId !== null}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0cad4a] px-6 text-[14px] font-semibold text-white hover:bg-[#099a42] disabled:cursor-wait disabled:opacity-60"
              >
                <Power className="size-4" aria-hidden="true" />
                {statusBusyId !== null
                  ? "Updating..."
                  : isProviderActive(providerStatusToConfirm.status)
                    ? "Deactivate Provider"
                    : "Activate Provider"}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* PINNOR DELETE CONFIRMATION MODAL */}
      {providerToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111]/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) cancelDelete();
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-provider-title"
            aria-describedby="delete-provider-description"
            className="w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex size-[56px] shrink-0 items-center justify-center rounded-full bg-[#fff0ed] text-[#e05248]">
                <TriangleAlert className="size-7" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={cancelDelete}
                disabled={deletingId !== null}
                aria-label="Close delete confirmation"
                className="rounded-full p-2 text-[#777] hover:bg-[#f4f4f4] disabled:opacity-40"
              >
                <X className="size-5" />
              </button>
            </div>

            <h2 id="delete-provider-title" className="mt-5 text-[24px] font-bold text-[#171717]">
              Delete Healthcare Provider?
            </h2>
            <p id="delete-provider-description" className="mt-3 text-[14px] leading-6 text-[#666]">
              You are about to delete <span className="font-bold text-[#222]">{providerToDelete.name}</span> from Pinnor.
              This action cannot be undone.
            </p>

            <div className="mt-5 rounded-[12px] border border-[#f4d4cf] bg-[#fff8f6] px-4 py-4">
              <p className="text-[13px] font-semibold text-[#a33e34]">
                Important: linked records may be affected
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[#80544e]">
                Services, appointment availability, and bookings linked to this provider may be affected.
                The backend determines whether deletion is permitted and how related records are handled.
              </p>
            </div>

            {actionError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-[13px] text-red-700">
                {actionError}
              </p>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelDeleteRef}
                type="button"
                onClick={cancelDelete}
                disabled={deletingId !== null}
                className="min-h-[46px] rounded-full border border-[#cbd4ce] px-6 text-[14px] font-semibold text-[#45554a] hover:bg-[#f5f8f6] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingId !== null}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#df4d43] px-6 text-[14px] font-semibold text-white hover:bg-[#c53e35] disabled:cursor-wait disabled:opacity-60"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {deletingId !== null ? "Deleting..." : "Delete Provider"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
