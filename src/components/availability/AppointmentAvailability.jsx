
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  MapPin,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

// ============================================================
// CONFIGURATION
// ============================================================

const TIME_ZONE = "Africa/Lagos";

const WEEK_DAYS = [
  "Mo", "Tu", "We", "Th", "Fr", "Sa", "Su",
];

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const TIME_PERIODS = [
  { name: "Morning", icon: Sun },
  { name: "Afternoon", icon: Sun },
  { name: "Evening", icon: Moon },
];

const STATUS_STYLES = {
  available: {
    label: "Available",
    className:
      "border-[#0cad4a] bg-[#dcf8e7] text-[#087a35]",
  },
  unpublished: {
    label: "Unpublished",
    className:
      "border-[#3478f6] bg-[#e6efff] text-[#245ac2]",
  },
  booked: {
    label: "Booked",
    className:
      "border-[#f59e0b] bg-[#fff0d2] text-[#a85a08]",
  },
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================================
// DATE HELPERS
// ============================================================

function dateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getLagosNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    year: Number(parts.year),
    month: Number(parts.month) - 1,
    minutes:
      Number(parts.hour) * 60 +
      Number(parts.minute),
  };
}

function calendarDays(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const count =
    Math.ceil((offset + daysInMonth) / 7) * 7;

  return Array.from({ length: count }, (_, index) => {
    const date = new Date(
      year,
      month,
      index - offset + 1
    );

    return {
      key: dateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === month,
    };
  });
}

function formatTime(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const hour12 = hour % 12 || 12;

  return (
    `${String(hour12).padStart(2, "0")}:` +
    `${String(minute).padStart(2, "0")} ` +
    (hour < 12 ? "AM" : "PM")
  );
}

function formatDateLabel(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
    return "";
  }

  const [year, month, day] =
    value.split("-").map(Number);

  return new Date(
    year,
    month - 1,
    day
  ).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isFutureSlot(slot, now) {
  if (!slot || !now) return false;

  return (
    slot.date > now.date ||
    (
      slot.date === now.date &&
      slot.minutes > now.minutes
    )
  );
}

// ============================================================
// BACKEND SLOT NORMALIZATION
// ============================================================

function getSlotStatus(slot) {
  const status = String(
    slot.status || ""
  ).toLowerCase();

  // Booked slots must never be selectable.
  if (status === "booked") {
    return "booked";
  }

  // A slot explicitly marked unpublished,
  // or marked is_published=false, is disabled.
  if (
    status === "unpublished" ||
    slot.is_published === false ||
    slot.isPublished === false
  ) {
    return "unpublished";
  }

  if (
    status === "available" &&
    (
      slot.is_published === true ||
      slot.isPublished === true
    )
  ) {
    return "available";
  }

  // Other statuses are not assumed available.
  return null;
}

function normalizeSlot(raw) {
  if (
    !raw ||
    typeof raw !== "object"
  ) {
    return null;
  }

  const slot =
    raw.slot && typeof raw.slot === "object"
      ? raw.slot
      : raw;

  const id = String(
    slot.id ||
    slot.slotId ||
    slot.slot_id ||
    ""
  );

  const providerId = String(
    slot.provider_id ||
    slot.providerId ||
    ""
  );

  const serviceId = String(
    slot.service_id ||
    slot.serviceId ||
    ""
  );

  if (
    !UUID.test(id) ||
    !UUID.test(providerId) ||
    !UUID.test(serviceId)
  ) {
    return null;
  }

  const status = getSlotStatus(slot);

  if (!status) return null;

  const startTime =
    slot.start_time ||
    slot.startTime;

  if (!startTime) return null;

  const timestamp = new Date(startTime);

  if (
    Number.isNaN(timestamp.getTime())
  ) {
    return null;
  }

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(timestamp)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  const minutes =
    Number(parts.hour) * 60 +
    Number(parts.minute);

  return {
    id,
    providerId,
    serviceId,
    date:
      `${parts.year}-${parts.month}-${parts.day}`,
    minutes,
    time: formatTime(minutes),
    status,
  };
}

// ============================================================
// API HELPERS
// ============================================================

async function getApiArray(url) {
  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const result = await response
    .json()
    .catch(() => null);

  if (
    !response.ok ||
    result?.success === false ||
    !Array.isArray(result?.data)
  ) {
    throw new Error(
      result?.message ||
      `Unable to load data from ${url}.`
    );
  }

  return result.data;
}

// ============================================================
// COMPONENT
// ============================================================

export default function AppointmentAvailability({
  provider,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    booking,
    updateBooking,
    ready,
  } = useBooking();

  const isEditing =
    ["review", "review-selection"].includes(
      searchParams.get("returnTo")
    );

  const providerId = String(
    provider?.backendProviderId ||
    provider?.providerId ||
    provider?.id ||
    ""
  );

  const [now, setNow] = useState(null);

  const [month, setMonth] = useState(null);
  const [year, setYear] = useState(null);

  const [selectedDate, setSelectedDate] =
    useState("");

  const [selectedSlotId, setSelectedSlotId] =
    useState("");

  const [services, setServices] =
    useState([]);

  const [slots, setSlots] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [continuing, setContinuing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [selectionError, setSelectionError] =
    useState("");

  const [restored, setRestored] =
    useState(false);

  // ==========================================================
  // LIVE LAGOS CLOCK
  // ==========================================================

  useEffect(() => {
    function updateClock() {
      const current = getLagosNow();

      setNow(current);

      setMonth((previous) =>
        previous === null
          ? current.month
          : previous
      );

      setYear((previous) =>
        previous === null
          ? current.year
          : previous
      );
    }

    updateClock();

    const interval = setInterval(
      updateClock,
      30000
    );

    return () => clearInterval(interval);
  }, []);

  // ==========================================================
  // LOAD REAL SERVICES AND SLOTS
  // ==========================================================

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");
      setRestored(false);

      try {
        const [serviceData, slotData] =
          await Promise.all([
            getApiArray("/api/pinnor/services"),
            getApiArray("/api/pinnor/availability"),
          ]);

        if (!active) return;

        setServices(serviceData);
        setSlots(
          slotData
            .map(normalizeSlot)
            .filter(Boolean)
        );
      } catch (err) {
        if (!active) return;

        setError(
          err?.message ||
          "Unable to load appointment availability."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [providerId]);

  // ==========================================================
  // REAL PROVIDER SERVICES
  // ==========================================================

  const providerServices = useMemo(
    () =>
      services.filter(
        (service) =>
          String(
            service.provider_id ||
            service.providerId ||
            ""
          ) === providerId &&
          service.status === "active"
      ),
    [services, providerId]
  );

  const serviceById = useMemo(
    () =>
      new Map(
        providerServices.map(
          (service) => [
            String(service.id),
            service,
          ]
        )
      ),
    [providerServices]
  );

  // ==========================================================
  // REAL PROVIDER SLOTS
  // ==========================================================

  const providerSlots = useMemo(
    () =>
      slots.filter(
        (slot) =>
          slot.providerId === providerId &&
          serviceById.has(slot.serviceId)
      ),
    [slots, providerId, serviceById]
  );

  // ==========================================================
  // RESTORE PREVIOUS APPOINTMENT SELECTION
  // ==========================================================

  useEffect(() => {
    if (
      !ready ||
      !now ||
      loading ||
      restored
    ) {
      return;
    }

    const savedProviderId = String(
      booking?.provider?.backendProviderId ||
      booking?.provider?.id ||
      ""
    );

    if (savedProviderId === providerId) {
      const savedSlot = providerSlots.find(
        (slot) =>
          slot.id === booking?.slotId &&
          slot.status === "available" &&
          isFutureSlot(slot, now)
      );

      if (savedSlot) {
        setSelectedDate(savedSlot.date);
        setSelectedSlotId(savedSlot.id);

        const [
          savedYear,
          savedMonth,
        ] = savedSlot.date
          .split("-")
          .map(Number);

        setYear(savedYear);
        setMonth(savedMonth - 1);
      }
    }

    setRestored(true);
  }, [
    booking,
    loading,
    now,
    providerId,
    providerSlots,
    ready,
    restored,
  ]);

  // ==========================================================
  // CALENDAR
  // ==========================================================

  const days = useMemo(
    () =>
      year === null || month === null
        ? []
        : calendarDays(year, month),
    [year, month]
  );

  const dateCounts = useMemo(() => {
    const counts = {};

    for (const slot of providerSlots) {
      if (!isFutureSlot(slot, now)) {
        continue;
      }

      counts[slot.date] =
        (counts[slot.date] || 0) + 1;
    }

    return counts;
  }, [providerSlots, now]);

  // ==========================================================
  // SELECTED DATE TIMES
  // ==========================================================

  const daySlots = useMemo(
    () =>
      providerSlots
        .filter(
          (slot) =>
            slot.date === selectedDate &&
            isFutureSlot(slot, now)
        )
        .sort(
          (a, b) =>
            a.minutes - b.minutes ||
            a.id.localeCompare(b.id)
        ),
    [providerSlots, selectedDate, now]
  );

  // Multiple backend services may have slots
  // at the same time. We retain each real
  // slot ID rather than guessing a service.

  const duplicateTimeCounts = useMemo(() => {
    const counts = new Map();

    for (const slot of daySlots) {
      counts.set(
        slot.minutes,
        (counts.get(slot.minutes) || 0) + 1
      );
    }

    return counts;
  }, [daySlots]);

  const selectedSlot =
    providerSlots.find(
      (slot) =>
        slot.id === selectedSlotId &&
        slot.date === selectedDate &&
        slot.status === "available" &&
        isFutureSlot(slot, now)
    ) || null;

  const selectedService =
    selectedSlot
      ? serviceById.get(
          selectedSlot.serviceId
        )
      : null;

  const canContinue =
    ready &&
    restored &&
    !loading &&
    !refreshing &&
    !continuing &&
    Boolean(selectedSlot) &&
    Boolean(selectedService);

  // ==========================================================
  // REFRESH REAL AVAILABILITY
  // ==========================================================

  async function handleRefresh() {
    if (refreshing || continuing) {
      return;
    }

    setRefreshing(true);
    setError("");
    setSelectionError("");

    try {
      const slotData = await getApiArray(
        "/api/pinnor/availability"
      );

      setSlots(
        slotData
          .map(normalizeSlot)
          .filter(Boolean)
      );
    } catch (err) {
      setError(
        err?.message ||
        "Unable to refresh appointment availability."
      );
    } finally {
      setRefreshing(false);
    }
  }

  // ==========================================================
  // CALENDAR ACTIONS
  // ==========================================================

  function changeMonth(direction) {
    if (
      month === null ||
      year === null
    ) {
      return;
    }

    const next = new Date(
      year,
      month + direction,
      1
    );

    const current = getLagosNow();

    if (
      next.getFullYear() < current.year ||
      (
        next.getFullYear() === current.year &&
        next.getMonth() < current.month
      )
    ) {
      return;
    }

    setYear(next.getFullYear());
    setMonth(next.getMonth());
    setSelectedDate("");
    setSelectedSlotId("");
    setSelectionError("");
  }

  function changeYear(value) {
    const nextYear = Number(value);

    if (!Number.isInteger(nextYear)) {
      return;
    }

    const current = getLagosNow();

    if (nextYear < current.year) {
      return;
    }

    setYear(nextYear);

    if (
      nextYear === current.year &&
      month < current.month
    ) {
      setMonth(current.month);
    }

    setSelectedDate("");
    setSelectedSlotId("");
    setSelectionError("");
  }

  function changeCalendarMonth(value) {
    const nextMonth = Number(value);
    const current = getLagosNow();

    if (
      year === current.year &&
      nextMonth < current.month
    ) {
      return;
    }

    setMonth(nextMonth);
    setSelectedDate("");
    setSelectedSlotId("");
    setSelectionError("");
  }

  function chooseDate(value) {
    if (!dateCounts[value]) return;

    setSelectedDate(value);
    setSelectedSlotId("");
    setSelectionError("");
  }

  function chooseSlot(slot) {
    if (slot.status !== "available") {
      return;
    }

    if (!isFutureSlot(slot, getLagosNow())) {
      return;
    }

    setSelectedSlotId(slot.id);
    setSelectionError("");
  }

  // ==========================================================
  // CONTINUE WITH REAL SLOT
  // ==========================================================

  async function handleContinue() {
    if (!canContinue) return;

    const selectedId = selectedSlot.id;

    setContinuing(true);
    setSelectionError("");

    try {
      // Refresh immediately before navigation.
      // If another patient booked the slot,
      // prevent proceeding with stale availability.
      const latestData = await getApiArray(
        "/api/pinnor/availability"
      );

      const latestSlots = latestData
        .map(normalizeSlot)
        .filter(Boolean);

      setSlots(latestSlots);

      const current = getLagosNow();
      setNow(current);

      const latestSlot = latestSlots.find(
        (slot) =>
          slot.id === selectedId &&
          slot.providerId === providerId &&
          slot.status === "available" &&
          isFutureSlot(slot, current)
      );

      if (!latestSlot) {
        setSelectedSlotId("");

        setSelectionError(
          "This appointment is no longer available. Please choose another time."
        );

        return;
      }

      const service = serviceById.get(
        latestSlot.serviceId
      );

      if (!service) {
        setSelectionError(
          "The service for this appointment is no longer available."
        );

        return;
      }

      // Save the actual backend provider,
      // service and availability slot IDs.

      updateBooking({
        provider: {
          ...provider,
          id: providerId,
          backendProviderId: providerId,
        },
        date: latestSlot.date,
        time: latestSlot.time,
        slotId: latestSlot.id,
        service: {
          id: service.id,
          providerId,
          name: service.name,
          description:
            service.description || "",
          durationMinutes:
            service.duration_minutes ?? null,
        },
      });

      router.push(
        isEditing
          ? "/bookings/review-selection"
          : "/bookings/patient-information"
      );
    } catch (err) {
      setSelectionError(
        err?.message ||
        "Unable to verify this appointment. Please try again."
      );
    } finally {
      setContinuing(false);
    }
  }

  // ==========================================================
  // REAL PROVIDER DETAILS
  // ==========================================================

  const doctorName =
    provider?.name ||
    "Provider details unavailable";

  const specialty =
    provider?.specialty || "";

  const initials = doctorName
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // The public providers API returns the saved address as `address`.
  // Do not substitute the facility name for a missing street address.
  const location =
    provider?.address?.trim() ||
    provider?.location?.trim() ||
    null;

  const providerImage =
    provider?.image_url ||
    provider?.imageUrl ||
    provider?.image ||
    null;

  const experience =
    provider?.experience || null;

  const license =
    provider?.licenseNumber || null;

  const backHref = isEditing
    ? "/bookings/review-selection"
    : "/bookings/doctors";

  // ==========================================================
  // LOADING STATE
  // ==========================================================

  if (
    !ready ||
    !now ||
    !restored ||
    year === null ||
    month === null
  ) {
    return (
      <div className="site-frame flex min-h-[450px] items-center justify-center">
        <p className="text-[#777]">
          Loading appointment availability...
        </p>
      </div>
    );
  }

  // ==========================================================
  // USER INTERFACE
  // ==========================================================

  return (
    <main className="bg-white pb-4 pt-[125px] sm:pt-[140px]">
      <div className="site-frame">

        {/* DOCTOR PROFILE CARD */}
        <section className="rounded-[15px] border border-[#ececec] bg-white px-3 py-4 shadow-[0_3px_4px_rgba(0,0,0,0.22)] sm:px-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

            <div className="flex size-[82px] shrink-0 items-center justify-center overflow-hidden rounded-[7px] bg-[#e7f8ed] text-[24px] font-bold text-[#0cad4a]">
              {providerImage ? (
                <img
                  src={providerImage}
                  alt={doctorName}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0 flex-1">
              {specialty && (
                <span className="inline-flex rounded-full bg-[#d7f5e3] px-3 py-1 text-[11px] font-medium text-[#0cad4a]">
                  {specialty}
                </span>
              )}

              <h1 className="mt-1 text-[21px] font-bold leading-tight text-[#151515]">
                {doctorName}
              </h1>

              <div className="mt-2 grid gap-3 text-[#777] sm:grid-cols-3">

                <div className="flex items-center gap-2 sm:border-r sm:border-[#bcbcbc]">
                  <MapPin className="size-5 shrink-0 text-black" />
                  <span className="text-[13px] leading-4">
                    {location || "Location not provided"}
                  </span>
                </div>

                <div className="flex items-center gap-2 sm:border-r sm:border-[#bcbcbc] sm:pl-4">
                  <FileText className="size-5 shrink-0 text-black" />
                  <span className="text-[13px] leading-4">
                    {experience
                      ? `${experience} Experience`
                      : "Experience not provided"}
                  </span>
                </div>

                <div className="flex items-center gap-2 sm:pl-4">
                  <ShieldCheck className="size-5 shrink-0 text-black" />
                  <span className="text-[13px] leading-4">
                    {license
                      ? `License No: ${license}`
                      : "Professional details not provided"}
                  </span>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* API ERROR */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* AVAILABILITY LEGEND */}
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[12px] border border-[#e5e5e5] bg-white px-4 py-3">

          <span className="text-[13px] font-semibold text-[#333]">
            Time slot status:
          </span>

          {Object.entries(STATUS_STYLES).map(
            ([key, value]) => (
              <div
                key={key}
                className="flex items-center gap-2"
              >
                <span
                  className={`size-3 rounded-full border ${value.className}`}
                />

                <span className="text-[12px] text-[#555]">
                  {value.label}
                </span>
              </div>
            )
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing || continuing}
            className="ml-auto inline-flex items-center gap-2 text-[12px] font-semibold text-[#0cad4a] disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh times"}
          </button>
        </div>

        {/* DATE AND TIME TWO-COLUMN LAYOUT */}
        <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_1.13fr]">

          {/* LEFT: CALENDAR */}
          <section>
            <div className="mb-4 flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d6f5e3] text-[#0cad4a]">
                <CalendarDays className="size-6" />
              </div>

              <div>
                <h2 className="text-[18px] font-bold text-[#171717]">
                  Available Date
                </h2>

                <p className="text-[14px] text-[#777]">
                  Choose a date for your appointment
                </p>
              </div>
            </div>

            <div className="min-h-[340px] rounded-[15px] border-t-2 border-[#bdcfc3] bg-[#d5f5e3] px-4 py-5 shadow-[inset_0_3px_4px_rgba(0,0,0,0.1)] sm:px-7">

              {/* MONTH AND YEAR */}
              <div className="flex items-center justify-center gap-3 sm:gap-5">

                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  disabled={
                    year === now.year &&
                    month === now.month
                  }
                  aria-label="Previous month"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black disabled:opacity-40"
                >
                  <ChevronLeft className="size-6" />
                </button>

                <div className="flex min-w-0 items-center gap-1">

                  <select
                    aria-label="Calendar month"
                    value={month}
                    onChange={(event) =>
                      changeCalendarMonth(
                        event.target.value
                      )
                    }
                    className="min-w-0 max-w-[145px] rounded-[6px] border border-[#0cad4a] bg-white px-2 py-2 text-[17px] font-bold text-[#171717] sm:text-[20px]"
                  >
                    {MONTHS.map((name, index) => (
                      <option
                        key={name}
                        value={index}
                        disabled={
                          year === now.year &&
                          index < now.month
                        }
                      >
                        {name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Calendar year"
                    value={year}
                    onChange={(event) =>
                      changeYear(event.target.value)
                    }
                    className="rounded-[6px] border-0 bg-white px-2 py-2 text-[17px] font-bold text-[#171717] sm:text-[20px]"
                  >
                    {Array.from(
                      { length: 6 },
                      (_, index) => now.year + index
                    ).map((value) => (
                      <option
                        key={value}
                        value={value}
                      >
                        {value}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black"
                >
                  <ChevronRight className="size-6" />
                </button>
              </div>

              {/* WEEKDAYS */}
              <div className="mx-auto mt-6 grid max-w-[360px] grid-cols-7 gap-1 text-center">
                {WEEK_DAYS.map((day) => (
                  <span
                    key={day}
                    className="py-2 text-[14px] font-medium text-[#222]"
                  >
                    {day}
                  </span>
                ))}
              </div>

              {/* DATES */}
              <div className="mx-auto grid max-w-[360px] grid-cols-7 gap-1">
                {days.map((day) => {
                  const hasSlots =
                    day.inMonth &&
                    Boolean(dateCounts[day.key]);

                  const selected =
                    selectedDate === day.key;

                  return (
                    <button
                      key={day.key}
                      type="button"
                      disabled={!hasSlots || loading}
                      onClick={() =>
                        chooseDate(day.key)
                      }
                      aria-label={`${formatDateLabel(
                        day.key
                      )}, ${
                        hasSlots
                          ? "has recorded slots"
                          : "no recorded slots"
                      }`}
                      aria-pressed={selected}
                      className={`flex h-[39px] items-center justify-center rounded-[5px] text-[14px] font-medium transition ${
                        selected
                          ? "bg-[#0cad4a] text-white"
                          : hasSlots
                            ? "bg-white text-[#171717] hover:bg-[#b8edcb]"
                            : "cursor-not-allowed text-[#a7d1ba]"
                      }`}
                    >
                      {day.day}
                    </button>
                  );
                })}
              </div>

              {!loading &&
                Object.keys(dateCounts).length === 0 && (
                  <p className="mt-5 text-center text-[12px] text-[#567b65]">
                    No appointment slots were returned
                    for this provider.
                  </p>
                )}
            </div>
          </section>

          {/* RIGHT: TIME SLOTS */}
          <section className="lg:border-l lg:border-[#b9b9b9] lg:pl-6">

            <div className="mb-4 flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d6f5e3] text-[#0cad4a]">
                <Clock3 className="size-6" />
              </div>

              <div>
                <h2 className="text-[18px] font-bold text-[#171717]">
                  Available Time
                </h2>

                <p className="text-[14px] text-[#777]">
                  Select an available time slot
                </p>
              </div>
            </div>

            <div className="space-y-4">

              {TIME_PERIODS.map((period) => {
                const Icon = period.icon;

                const periodSlots = daySlots.filter(
                  (slot) => {
                    if (period.name === "Morning") {
                      return slot.minutes < 720;
                    }

                    if (period.name === "Afternoon") {
                      return (
                        slot.minutes >= 720 &&
                        slot.minutes < 960
                      );
                    }

                    return slot.minutes >= 960;
                  }
                );

                return (
                  <div
                    key={period.name}
                    className="min-h-[102px] rounded-[17px] border border-[#c2d6c8] border-t-2 bg-[#d5f5e3] px-4 py-3 shadow-[inset_0_3px_4px_rgba(0,0,0,0.12)]"
                  >
                    <div className="flex items-center gap-4">
                      <Icon className="size-5 shrink-0 text-[#307f4f]" />

                      <h3 className="text-[14px] font-semibold text-[#69736c]">
                        {period.name}
                      </h3>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-3 pl-7">

                      {periodSlots.length > 0 ? (
                        periodSlots.map((slot) => {
                          const selected =
                            selectedSlotId === slot.id;

                          const available =
                            slot.status === "available";

                          const style =
                            STATUS_STYLES[slot.status];

                          const showServiceName =
                            duplicateTimeCounts.get(
                              slot.minutes
                            ) > 1;

                          const serviceName =
                            serviceById.get(
                              slot.serviceId
                            )?.name;

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              disabled={
                                !available ||
                                refreshing ||
                                continuing
                              }
                              onClick={() =>
                                chooseSlot(slot)
                              }
                              aria-pressed={selected}
                              aria-label={[
                                slot.time,
                                serviceName,
                                style.label,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                              title={style.label}
                              className={`min-w-[85px] rounded-[10px] border px-3 py-2 text-[12px] font-semibold transition disabled:cursor-not-allowed ${
                                selected
                                  ? "border-[#087a35] bg-[#0cad4a] text-white ring-2 ring-[#87d9a7]"
                                  : style.className
                              }`}
                            >
                              <span className="block">
                                {slot.time}
                              </span>

                              {showServiceName &&
                                serviceName && (
                                  <span className="mt-1 block max-w-[140px] text-[10px] font-normal">
                                    {serviceName}
                                  </span>
                                )}

                              {!available && (
                                <span className="mt-1 block text-[10px]">
                                  {style.label}
                                </span>
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <span className="text-[12px] text-[#739280]">
                          {selectedDate
                            ? "No recorded times"
                            : "Select a date"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-3 text-[12px] text-[#888]">
              All times are displayed in West Africa
              Time.
            </p>

            <p className="mt-1 text-[12px] text-[#888]">
            </p>
          </section>
        </div>

        {/* SELECTED APPOINTMENT */}
        {selectedSlot && (
          <p className="mt-5 text-[13px] text-[#557563]">
            Selected:{" "}
            {formatDateLabel(selectedSlot.date)}
            {`, ${selectedSlot.time}`}
            {selectedService
              ? ` · ${selectedService.name}`
              : ""}
          </p>
        )}

        {/* SELECTION ERROR */}
        {selectionError && (
          <p
            role="alert"
            className="mt-4 text-[14px] text-red-600"
          >
            {selectionError}
          </p>
        )}

        {/* BACK AND CONTINUE */}
        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row">

          <Link
            href={backHref}
            className="inline-flex min-h-[57px] w-full items-center justify-center gap-3 rounded-[17px] border border-[#0cad4a] bg-white text-[14px] font-semibold text-[#0cad4a] transition hover:bg-[#effbf3] sm:w-[255px]"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="inline-flex min-h-[57px] w-full items-center justify-center gap-3 rounded-[17px] bg-[#0cad4a] text-[17px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50 sm:w-[270px]"
          >
            {continuing
              ? "Checking availability..."
              : "Continue"}

            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
