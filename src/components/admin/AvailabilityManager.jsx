
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
import { pinnorAdminMutation } from "@/lib/pinnor-admin-api";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const SELECT_STYLE =
  "h-[58px] w-full appearance-none rounded-[10px] border border-[#cecece] bg-white px-4 pr-12 text-[16px] text-[#555] outline-none focus:border-[#0cad4a]";

function todayISO() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());

  const part = (type) =>
    parts.find((item) => item.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function formatDate(value) {
  if (!value) return "No date selected";

  const date = new Date(`${value}T12:00:00Z`);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatShortDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T12:00:00Z`);

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getLagosDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const part = (type) =>
    parts.find((item) => item.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function getLagosTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function formatTime(value) {
  if (!value) return "";

  const match = String(value).match(/^(\d{2}):(\d{2})/);

  if (!match) return value;

  const hour = Number(match[1]);
  const minute = match[2];

  return `${String(hour % 12 || 12).padStart(2, "0")}:${minute} ${
    hour >= 12 ? "PM" : "AM"
  }`;
}

function changeMonth(value, offset) {
  const [year, month] = value.split("-").map(Number);

  return new Date(
    Date.UTC(year, month - 1 + offset, 1)
  ).toISOString().slice(0, 7);
}

function buildCalendar(monthValue) {
  const [year, month] = monthValue.split("-").map(Number);

  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const leadingDays = (firstDay.getUTCDay() + 6) % 7;

  const daysInMonth = new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();

  const totalCells =
    Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(
      Date.UTC(year, month - 1, index - leadingDays + 1)
    );

    return {
      iso: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      outsideMonth: date.getUTCMonth() !== month - 1,
    };
  });
}

function getProviderId(slot) {
  return String(
    slot?.provider_id ??
    slot?.providerId ??
    slot?.provider?.id ??
    ""
  );
}

function getServiceId(slot) {
  return String(
    slot?.service_id ??
    slot?.serviceId ??
    slot?.service?.id ??
    ""
  );
}

function getSlotId(slot) {
  return String(slot?.id ?? slot?._id ?? "");
}

function getSlotDate(slot) {
  return getLagosDate(
    slot?.start_time ??
    slot?.startTime ??
    slot?.start
  );
}

function getSlotStart(slot) {
  return getLagosTime(
    slot?.start_time ??
    slot?.startTime ??
    slot?.start
  );
}

function getSlotEnd(slot) {
  return getLagosTime(
    slot?.end_time ??
    slot?.endTime ??
    slot?.end
  );
}

function getSlotStatus(slot) {
  const status = String(slot?.status || "").toLowerCase();

  if (
    status === "booked" ||
    status === "confirmed" ||
    status === "completed"
  ) {
    return "booked";
  }

  if (
    status === "blocked" ||
    slot?.is_blocked === true ||
    slot?.isBlocked === true
  ) {
    return "blocked";
  }

  if (
    slot?.is_published === false ||
    slot?.isPublished === false ||
    status === "unpublished" ||
    status === "draft"
  ) {
    return "unpublished";
  }

  return "available";
}

function initials(name) {
  return String(name || "")
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getRecordName(record) {
  return record?.name ||
    record?.full_name ||
    record?.fullName ||
    record?.title ||
    "Unnamed";
}

export default function AvailabilityManager() {
  const {
    providers: backendProviders = [],
    services: backendServices = [],
    availability: backendAvailability = [],
    errors,
    loading,
    refresh,
  } = usePinnorAdminData();

  const [providerId, setProviderId] = useState("");
  const [selectedService, setSelectedService] = useState("all");
  const [currentMonth, setCurrentMonth] = useState(
    () => todayISO().slice(0, 7)
  );
  const [selectedDate, setSelectedDate] = useState(todayISO());

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busySlot, setBusySlot] = useState("");

  const providers = useMemo(() => {
    return backendProviders
      .filter((provider) => {
        const status = String(provider?.status || "").toLowerCase();

        return (
          provider?.id &&
          status !== "inactive" &&
          status !== "deleted"
        );
      })
      .sort((a, b) =>
        getRecordName(a).localeCompare(getRecordName(b))
      );
  }, [backendProviders]);

  const services = useMemo(() => {
    return backendServices.filter((service) => service?.id);
  }, [backendServices]);

  const slots = useMemo(() => {
    return Array.isArray(backendAvailability)
      ? backendAvailability
      : [];
  }, [backendAvailability]);

  useEffect(() => {
    if (!providers.length) {
      setProviderId("");
      return;
    }

    if (!providers.some((provider) => String(provider.id) === providerId)) {
      setProviderId(String(providers[0].id));
    }
  }, [providers, providerId]);

  const selectedProvider = useMemo(
    () =>
      providers.find(
        (provider) => String(provider.id) === providerId
      ) || null,
    [providers, providerId]
  );

  const providerSlots = useMemo(() => {
    return slots.filter(
      (slot) => getProviderId(slot) === providerId
    );
  }, [slots, providerId]);

  const assignedServices = useMemo(() => {
    if (!selectedProvider) return [];

    const assigned = selectedProvider.services;

    if (!Array.isArray(assigned)) return [];

    const ids = assigned.map((item) =>
      String(
        typeof item === "object"
          ? item?.id ?? item?.service_id ?? item?.serviceId
          : item
      )
    );

    return services.filter((service) =>
      ids.includes(String(service.id))
    );
  }, [selectedProvider, services]);

  const filteredSlots = useMemo(() => {
    if (selectedService === "all") return providerSlots;

    return providerSlots.filter(
      (slot) => getServiceId(slot) === selectedService
    );
  }, [providerSlots, selectedService]);

  const calendarDays = useMemo(
    () => buildCalendar(currentMonth),
    [currentMonth]
  );

  const [year, month] = currentMonth.split("-").map(Number);

  const yearOptions = Array.from(
    { length: 7 },
    (_, index) => year - 3 + index
  );

  const selectedDaySlots = useMemo(() => {
    return filteredSlots
      .filter((slot) => getSlotDate(slot) === selectedDate)
      .sort((a, b) =>
        getSlotStart(a).localeCompare(getSlotStart(b))
      );
  }, [filteredSlots, selectedDate]);

  const configuredDates = useMemo(() => {
    return new Set(
      filteredSlots.map(getSlotDate).filter(Boolean)
    );
  }, [filteredSlots]);

  const dateRange = useMemo(() => {
    const dates = filteredSlots
      .map(getSlotDate)
      .filter(Boolean)
      .sort();

    return dates.length
      ? `${formatShortDate(dates[0])} - ${formatShortDate(
          dates[dates.length - 1]
        )}`
      : "No published slots available";
  }, [filteredSlots]);

  useEffect(() => {
    const firstUpcoming = [...configuredDates]
      .sort()
      .find((date) => date >= todayISO());

    const firstDate =
      firstUpcoming ||
      [...configuredDates].sort()[0] ||
      todayISO();

    setSelectedDate(firstDate);
    setCurrentMonth(firstDate.slice(0, 7));
    setSelectedService("all");
  }, [providerId]);

  async function performSlotAction(slot, action) {
    const id = getSlotId(slot);

    if (!id) {
      setError("This availability record has no valid ID.");
      return;
    }

    const labels = {
      publish: "publish",
      unpublish: "unpublish",
      block: "block",
      delete: "delete",
    };

    if (
      action === "delete" &&
      !window.confirm(
        "Delete this availability slot? Booked slots cannot be deleted."
      )
    ) {
      return;
    }

    setBusySlot(id);
    setMessage("");
    setError("");

    try {
      if (action === "delete") {
        await pinnorAdminMutation({
          resource: "availability",
          method: "DELETE",
          id,
        });
      } else {
        await pinnorAdminMutation({
          resource: "availability",
          method: "PATCH",
          id,
          action,
        });
      }

      setMessage(
        `Availability slot successfully ${labels[action]}ed.`
      );

      refresh();
    } catch (err) {
      setError(
        err?.message || "Unable to update availability."
      );
    } finally {
      setBusySlot("");
    }
  }

  const hasLoadError =
    errors?.providers ||
    errors?.services ||
    errors?.availability;

  return (
    <div className="w-full">
      <div className="flex flex-col gap-[14px] lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[34px] font-bold leading-tight tracking-[-0.6px] text-black">
            Appointment Availability
          </h1>

          <p className="mt-2 text-[18px] tracking-[0.03em] text-[#3f3f3f]">
            View and manage available appointment slots
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => refresh()}
            disabled={loading}
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-[9px] border border-[#08ae4d] px-5 text-[15px] font-semibold text-[#08ae4d] hover:bg-[#eefbf3] disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <Link
            href="/admin/providers/select?mode=availability"
            className="inline-flex h-[48px] shrink-0 items-center justify-center gap-2 rounded-[9px] bg-[#08ae4d] px-7 text-[17px] font-semibold text-white transition hover:bg-[#079944]"
          >
            <Plus className="size-5" strokeWidth={2.5} />
            Add Availability
          </Link>
        </div>
      </div>

      {message && (
        <p
          role="status"
          className="mt-5 rounded-[9px] border border-[#b5e8c7] bg-[#ebfaf0] px-4 py-3 text-[14px] text-[#168044]"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-[9px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-600"
        >
          {error}
        </p>
      )}

      {hasLoadError && (
        <div className="mt-5 rounded-[9px] border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-800">
          <p className="font-semibold">
            Some backend data could not be loaded.
          </p>
          {errors?.providers && <p>Providers: {errors.providers}</p>}
          {errors?.services && <p>Services: {errors.services}</p>}
          {errors?.availability && (
            <p>Availability: {errors.availability}</p>
          )}
        </div>
      )}

      <div className="mt-[42px] grid gap-[14px] lg:grid-cols-3">
        <div>
          <label
            htmlFor="availability-provider"
            className="mb-2 block text-[16px] font-medium text-[#555]"
          >
            Select Provider / Facility
          </label>

          <div className="relative">
            <select
              id="availability-provider"
              value={providerId}
              onChange={(event) => {
                setProviderId(event.target.value);
                setMessage("");
                setError("");
              }}
              className={SELECT_STYLE}
              disabled={loading || providers.length === 0}
            >
              {!providers.length && (
                <option value="">
                  {loading ? "Loading providers..." : "No providers available"}
                </option>
              )}

              {providers.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {getRecordName(provider)}
                </option>
              ))}
            </select>

            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#666]" />
          </div>
        </div>

        <div>
          <label
            htmlFor="availability-service"
            className="mb-2 block text-[16px] font-medium text-[#555]"
          >
            Select Service
          </label>

          <div className="relative">
            <select
              id="availability-service"
              value={selectedService}
              onChange={(event) =>
                setSelectedService(event.target.value)
              }
              className={SELECT_STYLE}
            >
              <option value="all">All Services</option>

              {assignedServices.map((service) => (
                <option key={service.id} value={service.id}>
                  {getRecordName(service)}
                </option>
              ))}
            </select>

            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#666]" />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[16px] font-medium text-[#555]">
            Date Range
          </label>

          <div className="flex h-[58px] items-center gap-2 rounded-[10px] border border-[#cecece] bg-white px-4 text-[14px] text-[#555]">
            <CalendarDays className="size-4 shrink-0 text-[#777]" />
            <span className="truncate">{dateRange}</span>
          </div>
        </div>
      </div>



      <div className="mt-[35px] grid gap-[40px] xl:grid-cols-[0.96fr_1fr]">
        <section className="rounded-[20px] border border-[#d0d0d0] bg-white px-5 py-5 shadow-[0_1px_5px_rgba(0,0,0,0.15)] sm:px-7">
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() =>
                setCurrentMonth((value) => changeMonth(value, -1))
              }
              aria-label="Previous month"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-black transition hover:bg-[#f6f6f6]"
            >
              <ChevronLeft className="size-6" />
            </button>

            <div className="relative">
              <select
                aria-label="Select month"
                value={month - 1}
                onChange={(event) =>
                  setCurrentMonth(
                    `${year}-${String(
                      Number(event.target.value) + 1
                    ).padStart(2, "0")}`
                  )
                }
                className="h-[45px] max-w-[140px] appearance-none rounded-[8px] border border-[#0cad4a] bg-white pl-3 pr-7 text-[18px] font-bold text-black outline-none sm:text-[22px]"
              >
                {MONTHS.map((name, index) => (
                  <option key={name} value={index}>
                    {name}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-[#0cad4a]" />
            </div>

            <div className="relative">
              <select
                aria-label="Select year"
                value={year}
                onChange={(event) =>
                  setCurrentMonth(
                    `${event.target.value}-${String(month).padStart(2, "0")}`
                  )
                }
                className="h-[45px] appearance-none bg-white pl-2 pr-6 text-[18px] font-bold text-black outline-none sm:text-[22px]"
              >
                {yearOptions.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 size-3 -translate-y-1/2 text-[#0cad4a]" />
            </div>

            <button
              type="button"
              onClick={() =>
                setCurrentMonth((value) => changeMonth(value, 1))
              }
              aria-label="Next month"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-black transition hover:bg-[#f6f6f6]"
            >
              <ChevronRight className="size-6" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-[15px] font-semibold text-[#242424] sm:text-[18px]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-[4px]">
            {calendarDays.map((date) => {
              const available = configuredDates.has(date.iso);
              const selected = selectedDate === date.iso;

              return (
                <button
                  key={date.iso}
                  type="button"
                  disabled={date.outsideMonth}
                  onClick={() => setSelectedDate(date.iso)}
                  aria-label={`${formatDate(date.iso)}${
                    available ? ", configured" : ""
                  }`}
                  aria-pressed={selected}
                  className={`flex h-[46px] items-center justify-center rounded-[6px] text-[15px] font-medium transition sm:h-[50px] sm:text-[17px] ${
                    date.outsideMonth
                      ? "cursor-default text-[#d4d4d4]"
                      : available
                        ? "bg-[#0cad4a] text-white hover:bg-[#099a42]"
                        : "text-[#9e9e9e] hover:bg-[#f0f8f3]"
                  } ${
                    selected && !date.outsideMonth
                      ? "ring-2 ring-[#07883d] ring-offset-1"
                      : ""
                  }`}
                >
                  {date.day}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-[12px] text-[#777]">
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded bg-[#0cad4a]" />
              Published slot date
            </span>

            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded border border-[#999]" />
              Selected date
            </span>
          </div>
        </section>

        <section className="flex min-h-[440px] flex-col rounded-[20px] border border-[#a7a7a7] bg-white p-6 shadow-[0_1px_5px_rgba(0,0,0,0.13)]">
          {selectedProvider ? (
            <>
              <div className="flex items-start justify-between gap-5">
                <div className="flex items-center gap-4">
                  <div className="flex size-[62px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e7f7ed]">
                    {selectedProvider.image ||
                    selectedProvider.avatar ? (
                      <img
                        src={
                          selectedProvider.image ||
                          selectedProvider.avatar
                        }
                        alt={getRecordName(selectedProvider)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[20px] font-bold text-[#228a51]">
                        {initials(getRecordName(selectedProvider))}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-[21px] font-bold text-black">
                      {getRecordName(selectedProvider)}
                    </h2>

                    <p className="mt-1 text-[15px] text-[#666]">
                      {selectedProvider.specialty ||
                        selectedProvider.speciality ||
                        selectedProvider.type ||
                        "Healthcare Provider"}
                    </p>
                  </div>
                </div>

                <Link
                  href="/admin/providers/select?mode=availability"
                  className="mt-2 text-[15px] text-[#0cad4a] hover:underline"
                >
                  Change
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#e2f8e9] px-4 py-1.5 text-[13px] font-semibold text-[#0a9c45]">
                  Live Backend Data
                </span>

                <span className="text-[12px] text-[#888]">
                  {providerSlots.length} returned slot(s)
                </span>
              </div>

              <div className="mt-8">
                <p className="text-[17px] font-semibold text-[#333]">
                  {formatDate(selectedDate)}
                </p>

                <p className="mt-5 text-[16px] font-semibold text-[#777]">
                  Appointment Slots
                </p>
              </div>

              <div className="mt-3 flex flex-col gap-3">
                {selectedDaySlots.length > 0 ? (
                  selectedDaySlots.map((slot) => {
                    const status = getSlotStatus(slot);
                    const id = getSlotId(slot);

                    const styles = {
                      available:
                        "border-[#98dfb5] bg-[#def8e8] text-[#16834a]",
                      unpublished:
                        "border-[#a4dff3] bg-[#e0f6ff] text-[#188ab5]",
                      blocked:
                        "border-[#e9b5b5] bg-[#fff0f0] text-[#a94442]",
                      booked:
                        "border-[#e9c594] bg-[#ffedd5] text-[#ac6813]",
                    };

                    const labels = {
                      available: "Available",
                      unpublished: "Unpublished",
                      blocked: "Blocked",
                      booked: "Booked",
                    };

                    return (
                      <div
                        key={id || `${getSlotDate(slot)}-${getSlotStart(slot)}`}
                        className={`rounded-[10px] border p-3 ${styles[status]}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-[12px] font-bold">
                              {labels[status]}
                            </p>

                            <p className="mt-1 text-[13px]">
                              {formatTime(getSlotStart(slot))}
                              {" - "}
                              {formatTime(getSlotEnd(slot))}
                            </p>
                          </div>

                          {status !== "booked" && (
                            <div className="flex flex-wrap gap-2">
                              {status === "available" && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busySlot === id || !id}
                                    onClick={() =>
                                      performSlotAction(slot, "unpublish")
                                    }
                                    className="rounded-md border border-current px-2 py-1 text-[11px] font-semibold disabled:opacity-50"
                                  >
                                    Unpublish
                                  </button>

                                  <button
                                    type="button"
                                    disabled={busySlot === id || !id}
                                    onClick={() =>
                                      performSlotAction(slot, "block")
                                    }
                                    className="rounded-md border border-current px-2 py-1 text-[11px] font-semibold disabled:opacity-50"
                                  >
                                    Block
                                  </button>
                                </>
                              )}

                              {status === "unpublished" && (
                                <button
                                  type="button"
                                  disabled={busySlot === id || !id}
                                  onClick={() =>
                                    performSlotAction(slot, "publish")
                                  }
                                  className="rounded-md border border-current px-2 py-1 text-[11px] font-semibold disabled:opacity-50"
                                >
                                  Publish
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={busySlot === id || !id}
                                onClick={() =>
                                  performSlotAction(slot, "delete")
                                }
                                aria-label="Delete availability slot"
                                className="rounded-md border border-current p-1.5 disabled:opacity-50"
                              >
                                {busySlot === id ? (
                                  <RefreshCw className="size-3 animate-spin" />
                                ) : (
                                  <Trash2 className="size-3" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-[14px] leading-6 text-[#888]">
                    {loading
                      ? "Loading availability..."
                      : "No published, available slots were returned by the backend for this date."}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-5 text-[12px] text-[#666]">
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#0cad4a]" />
                  Available
                </span>

                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#10a9e3]" />
                  Unpublished
                </span>

                <span className="flex items-center gap-2">
                  <span className="size-3 rounded-full bg-[#b97611]" />
                  Booked
                </span>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-end gap-4 pt-10">
                <Link
                  href={`/admin/availability/manage?providerId=${encodeURIComponent(
                    selectedProvider.id
                  )}`}
                  className="inline-flex h-[42px] items-center justify-center rounded-[10px] border border-[#0cad4a] px-5 text-[15px] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3]"
                >
                  Manage Availability
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <Clock3 className="size-10 text-[#0cad4a]" />

              <h2 className="mt-4 text-[20px] font-semibold text-[#333]">
                {loading ? "Loading Providers" : "No Provider Available"}
              </h2>

              <p className="mt-2 text-[14px] text-[#777]">
                {loading
                  ? "Retrieving providers from the backend."
                  : "No active backend providers were returned."}
              </p>

              {!loading && (
                <button
                  type="button"
                  onClick={() => refresh()}
                  className="mt-5 rounded-lg bg-[#0cad4a] px-5 py-3 text-[14px] font-semibold text-white"
                >
                  Try Again
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
