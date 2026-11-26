
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  RefreshCw,
  Stethoscope,
} from "lucide-react";

// ============================================================
// LIVE BACKEND REQUEST
// ============================================================

async function fetchResource(resource, signal) {
  const response = await fetch(
    `/api/pinnor/${resource}`,
    {
      cache: "no-store",
      signal,
    }
  );

  const result = await response.json();

  if (
    !response.ok ||
    result?.success !== true ||
    !Array.isArray(result?.data)
  ) {
    throw new Error(
      result?.message ||
        result?.error ||
        `Failed to load ${resource}`
    );
  }

  return result.data;
}

// ============================================================
// HELPERS
// ============================================================

function isActive(record) {
  return (
    String(record?.status || "").toLowerCase() ===
    "active"
  );
}

function getInitials(name) {
  return String(name || "")
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function formatSlotDateTime(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function getProviderServices(services, providerId) {
  const unique = new Map();

  for (const service of services) {
    if (
      service.provider_id !== providerId ||
      !isActive(service)
    ) {
      continue;
    }

    // Avoid displaying duplicate service names
    // where the backend has duplicate records.
    const label = String(
      service.name || ""
    ).trim();

    const key = [
      label.toLowerCase(),
      service.duration_minutes,
    ].join("-");

    if (!unique.has(key)) {
      unique.set(key, service);
    }
  }

  return [...unique.values()];
}

function getUpcomingSlots(
  availability,
  providerId
) {
  const now = Date.now();

  return availability
    .filter(
      (slot) =>
        slot.provider_id === providerId &&
        slot.is_published === true &&
        String(slot.status).toLowerCase() ===
          "available" &&
        Number.isFinite(
          Date.parse(slot.start_time)
        ) &&
        Date.parse(slot.start_time) > now
    )
    .sort(
      (a, b) =>
        Date.parse(a.start_time) -
        Date.parse(b.start_time)
    );
}

// ============================================================
// LIVE PROVIDER CARD
// ============================================================

function LiveProviderCard({
  provider,
  services,
  availability,
}) {
  const assignedServices = getProviderServices(
    services,
    provider.id
  );

  const upcomingSlots = getUpcomingSlots(
    availability,
    provider.id
  );

  return (
    <article className="overflow-hidden rounded-[13px] border border-[#bcd8ca] bg-[#e9fff4] p-5">
      <div className="flex items-start gap-4">
        <div className="flex size-[76px] shrink-0 items-center justify-center rounded-[12px] bg-[#d9f5e5]">
          <span className="text-[22px] font-bold text-[#238653]">
            {getInitials(provider.name)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[18px] font-bold text-[#222]">
            {provider.name}
          </h3>

          <p className="mt-1 text-[13px] text-[#666]">
            {provider.specialty ||
              "Healthcare Provider"}
          </p>

          <p className="mt-2 text-[12px] font-semibold text-[#0cad4a]">
            Live Pinnor API
          </p>
        </div>
      </div>

      {provider.bio && (
        <p className="mt-5 text-[13px] leading-6 text-[#666]">
          {provider.bio}
        </p>
      )}

      <div className="mt-5 border-t border-[#c5e5d1] pt-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="size-4 text-[#0cad4a]" />

          <h4 className="text-[14px] font-semibold text-[#333]">
            Services
          </h4>
        </div>

        {assignedServices.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {assignedServices.map((service) => (
              <span
                key={service.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[12px] text-[#52735f]"
              >
                <Check className="size-3.5 text-[#0cad4a]" />

                {service.name}

                {service.duration_minutes
                  ? ` · ${service.duration_minutes} min`
                  : ""}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-[13px] text-[#888]">
            No active services assigned.
          </p>
        )}
      </div>

      <div className="mt-5 border-t border-[#c5e5d1] pt-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-4 text-[#0cad4a]" />

          <h4 className="text-[14px] font-semibold text-[#333]">
            Upcoming Published Availability
          </h4>
        </div>

        {upcomingSlots.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {upcomingSlots.slice(0, 5).map((slot) => (
              <span
                key={slot.id}
                className="rounded-lg border border-[#8fd4a9] bg-white px-3 py-2 text-[12px] text-[#27844d]"
              >
                {formatSlotDateTime(slot.start_time)}
                {" WAT"}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-[13px] text-[#888]">
            No upcoming published appointment slots.
          </p>
        )}
      </div>
    </article>
  );
}

// ============================================================
// LIVE PROVIDERS SECTION
// ============================================================

export default function LiveProvidersSection() {
  const [data, setData] = useState({
    providers: [],
    services: [],
    availability: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDirectory() {
      setLoading(true);
      setError("");

      try {
        const [
          providers,
          services,
          availability,
        ] = await Promise.all([
          fetchResource(
            "providers",
            controller.signal
          ),
          fetchResource(
            "services",
            controller.signal
          ),
          fetchResource(
            "availability",
            controller.signal
          ),
        ]);

        if (controller.signal.aborted) return;

        setData({
          providers,
          services,
          availability,
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.message ||
            "Unable to load live providers."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDirectory();

    return () => controller.abort();
  }, [reloadCount]);

  const activeProviders = useMemo(
    () => data.providers.filter(isActive),
    [data.providers]
  );

  return (
    <section
      id="live-providers"
      className="site-frame pb-10 sm:pb-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold uppercase text-[#0cad4a]">
            Connected to Pinnor Backend
          </p>

          <h2 className="mt-2 text-[29px] font-bold text-[#111] sm:text-[34px]">
            Live Healthcare Providers
          </h2>

          <p className="mt-2 text-[14px] text-[#777]">
            Providers and services retrieved from
            the Pinnor Health API.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setReloadCount((count) => count + 1)
          }
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#0cad4a] px-4 py-2 text-[13px] font-semibold text-[#0cad4a] disabled:opacity-50"
        >
          <RefreshCw className="size-4" />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="mt-6 rounded-xl border border-[#ddd] p-8 text-[14px] text-[#777]">
          Loading providers from the backend...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-[14px] text-red-600"
        >
          {error}
        </div>
      )}

      {!loading &&
        !error &&
        activeProviders.length === 0 && (
          <div className="mt-6 rounded-xl border border-[#ddd] p-8 text-[14px] text-[#777]">
            No active providers have been returned
            by the backend.
          </div>
        )}

      {!loading &&
        !error &&
        activeProviders.length > 0 && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activeProviders.map((provider) => (
              <LiveProviderCard
                key={provider.id}
                provider={provider}
                services={data.services}
                availability={data.availability}
              />
            ))}
          </div>
        )}

      <p className="mt-5 text-[12px] text-[#888]">
        Live provider information is read-only for now.
        Backend appointment booking will be enabled
        after we connect patient details and real slot IDs.
      </p>
    </section>
  );
}
