
"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Search,
  Stethoscope,
  X,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";

const inputClass =
  "mt-2 h-[46px] w-full rounded-lg border border-[#dedede] bg-white px-3 text-[13px] text-[#333] outline-none focus:border-[#0cad4a]";

function isActive(status) {
  return String(status || "").trim().toLowerCase() === "active";
}

export default function ProviderServicesStep({
  formData = {},
  setFormData,
  serviceMode = false,
}) {
  const [search, setSearch] = useState("");

  const {
    services: liveServices = [],
    providers: liveProviders = [],
    loading,
    errors = {},
    refresh,
  } = usePinnorAdminData();

  // ==========================================================
  // LIVE HEALTHCARE PROVIDERS
  // ==========================================================

  const providers = useMemo(() => {
    return liveProviders
      .filter(
        (provider) =>
          provider?.id && isActive(provider.status)
      )
      .map((provider) => ({
        id: String(provider.id),
        name: String(
          provider.name || "Unnamed Provider"
        ),
      }))
      .sort((a, b) =>
        a.name.localeCompare(b.name)
      );
  }, [liveProviders]);

  // ==========================================================
  // LIVE ACTIVE SERVICES
  // ==========================================================

  const services = useMemo(() => {
    const byId = new Map();

    for (const service of liveServices) {
      if (
        !service?.id ||
        !isActive(service.status)
      ) {
        continue;
      }

      byId.set(String(service.id), {
        id: String(service.id),
        name: String(
          service.name || "Unnamed Service"
        ),
        description: String(
          service.description || ""
        ),
        durationMinutes: Number(
          service.duration_minutes ?? 30
        ),
        providerId: String(
          service.provider_id || ""
        ),
      });
    }

    return [...byId.values()].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [liveServices]);

  // ==========================================================
  // SELECTED TEMPLATE
  // ==========================================================

  const selectedTemplate = services.find(
    (service) =>
      service.id ===
      String(formData.serviceTemplateId || "")
  );

  // ==========================================================
  // SEARCH SERVICES
  // ==========================================================

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return services;

    return services.filter(
      (service) =>
        service.name.toLowerCase().includes(query) ||
        service.description
          .toLowerCase()
          .includes(query)
    );
  }, [services, search]);

  // ==========================================================
  // UPDATE FORM DATA
  // ==========================================================

  function updateField(field, value) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // ==========================================================
  // SELECT SERVICE TEMPLATE
  // ==========================================================

  function useTemplate(service) {
    // Copies service details only.
    // Does not reassign an existing service.
    setFormData((previous) => ({
      ...previous,
      serviceTemplateId: service.id,
      serviceName: service.name,
      serviceDescription: service.description,
      durationMinutes:
        [15, 30, 45, 60].includes(
          service.durationMinutes
        )
          ? service.durationMinutes
          : previous.durationMinutes ?? 30,
    }));
  }

  function clearTemplate() {
    setFormData((previous) => ({
      ...previous,
      serviceTemplateId: "",
    }));
  }

  // ==========================================================
  // USER INTERFACE
  // ==========================================================

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-[23px] font-bold text-[#222]">
          Specialties / Services
        </h2>

        <p className="mt-1 text-[13px] text-[#777]">
          Create a service for a healthcare provider,
          or start from an existing service.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* LEFT COLUMN */}

        <div className="space-y-5">
          <div>
            <h3 className="text-[15px] font-semibold text-[#333]">
              Service details
            </h3>

            <p className="mt-1 text-[12px] text-[#888]">
              What the service is and who offers it.
            </p>
          </div>

          {/* SERVICE NAME */}

          <div>
            <label
              htmlFor="service-name"
              className="text-[13px] font-medium text-[#444]"
            >
              Service name
            </label>

            <input
              id="service-name"
              type="text"
              maxLength={120}
              required
              value={formData.serviceName || ""}
              onChange={(event) =>
                updateField(
                  "serviceName",
                  event.target.value
                )
              }
              placeholder="e.g. General Consultation"
              className={inputClass}
            />
          </div>

          {/* HEALTHCARE PROVIDER */}

          <div>
            <label
              htmlFor="service-provider"
              className="text-[13px] font-medium text-[#444]"
            >
              Healthcare Provider
            </label>

            {serviceMode ? (
              <>
                <select
                  id="service-provider"
                  value={
                    formData.serviceProviderId || ""
                  }
                  onChange={(event) =>
                    updateField(
                      "serviceProviderId",
                      event.target.value
                    )
                  }
                  required
                  disabled={loading}
                  className={inputClass}
                >
                  <option value="">
                    {loading
                      ? "Loading providers..."
                      : "Select healthcare provider"}
                  </option>

                  {providers.map((provider) => (
                    <option
                      key={provider.id}
                      value={provider.id}
                    >
                      {provider.name}
                    </option>
                  ))}
                </select>

                {errors.providers && (
                  <p
                    role="alert"
                    className="mt-2 text-[12px] text-red-600"
                  >
                    Unable to load providers:{" "}
                    {errors.providers}
                  </p>
                )}

                {!loading &&
                  !errors.providers &&
                  providers.length === 0 && (
                    <p className="mt-2 text-[12px] text-[#888]">
                      No active healthcare providers
                      are available.
                    </p>
                  )}
              </>
            ) : (
              <select
                id="service-provider"
                value="current"
                disabled
                className={inputClass}
              >
                <option value="current">
                  {formData.name ||
                    formData.providerName ||
                    "Current Provider"}
                </option>
              </select>
            )}
          </div>

          {/* DESCRIPTION */}

          <div>
            <label
              htmlFor="service-description"
              className="text-[13px] font-medium text-[#444]"
            >
              Short description (optional)
            </label>

            <textarea
              id="service-description"
              rows={4}
              maxLength={2000}
              value={
                formData.serviceDescription || ""
              }
              onChange={(event) =>
                updateField(
                  "serviceDescription",
                  event.target.value
                )
              }
              placeholder="What patients can expect from this service"
              className="mt-2 min-h-[100px] w-full resize-y rounded-lg border border-[#dedede] p-3 text-[13px] text-[#333] outline-none focus:border-[#0cad4a]"
            />
          </div>

          {/* APPOINTMENT LENGTH */}

          <div>
            <label
              htmlFor="service-duration"
              className="text-[13px] font-medium text-[#444]"
            >
              Appointment length
            </label>

            <select
              id="service-duration"
              value={
                formData.durationMinutes ?? 30
              }
              onChange={(event) =>
                updateField(
                  "durationMinutes",
                  Number(event.target.value)
                )
              }
              className={inputClass}
            >
              {[15, 30, 45, 60].map((minutes) => (
                <option
                  key={minutes}
                  value={minutes}
                >
                  {minutes} minutes
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* RIGHT COLUMN */}

        <div className="space-y-5">
          {/* SEARCH */}

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#999]" />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search for a service..."
              aria-label="Search existing services"
              className="h-[46px] w-full rounded-lg border border-[#dedede] pl-10 pr-3 text-[13px] outline-none focus:border-[#0cad4a]"
            />
          </div>

          {/* SELECTED TEMPLATE */}

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#333]">
                Selected template (
                {selectedTemplate ? 1 : 0})
              </h3>

              <button
                type="button"
                onClick={clearTemplate}
                disabled={
                  !formData.serviceTemplateId
                }
                className="text-[12px] font-medium text-[#0cad4a] disabled:opacity-40"
              >
                Clear All
              </button>
            </div>

            {selectedTemplate ? (
              <button
                type="button"
                onClick={clearTemplate}
                className="flex items-center gap-2 rounded-md bg-[#e6f8ed] px-3 py-2 text-[12px] text-[#41634c]"
              >
                {selectedTemplate.name}
                <X className="size-3" />
              </button>
            ) : (
              <p className="text-[12px] text-[#888]">
                No template selected yet.
              </p>
            )}
          </div>

          {/* AVAILABLE SERVICES */}

          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-[15px] font-semibold text-[#333]">
                Available Services
              </h3>

              <button
                type="button"
                onClick={() => refresh()}
                disabled={loading}
                className="text-[12px] font-medium text-[#0cad4a] hover:underline disabled:opacity-40"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="rounded-lg border border-dashed border-[#dedede] p-5 text-[13px] text-[#888]">
                Loading available services...
              </div>
            ) : errors.services ? (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-[13px] text-red-600"
              >
                Unable to load services:{" "}
                {errors.services}
              </div>
            ) : filteredServices.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredServices.map((service) => {
                  const selected =
                    selectedTemplate?.id ===
                    service.id;

                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() =>
                        useTemplate(service)
                      }
                      aria-pressed={selected}
                      className={`flex min-h-[46px] items-center gap-2 rounded-lg border px-3 text-left transition ${
                        selected
                          ? "border-[#8bdfaa] bg-[#e8f9ee]"
                          : "border-[#dedede] bg-white hover:border-[#8bdfaa]"
                      }`}
                    >
                      <Stethoscope className="size-4 shrink-0 text-[#999]" />

                      <span className="flex-1 text-[12px] text-[#444]">
                        {service.name}
                      </span>

                      <span
                        className={`flex size-4 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? "border-[#0cad4a] bg-[#0cad4a]"
                            : "border-[#ddd] bg-white"
                        }`}
                      >
                        {selected && (
                          <Check className="size-3 text-white" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-[#dedede] p-5 text-[13px] text-[#888]">
                {search.trim()
                  ? "No services match your search."
                  : "No active services are currently available."}
              </p>
            )}

            <p className="mt-3 text-[12px] text-[#888]">
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
