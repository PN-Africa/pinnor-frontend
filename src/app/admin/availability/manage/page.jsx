
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Ban,
  CalendarCheck2,
  EyeOff,
  CircleHelp,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
import { pinnorAdminMutation } from "@/lib/pinnor-admin-api";

// ============================================================
// DATE AND TIME HELPERS
// ============================================================

const BASE_TIMES = Array.from({ length: 17 }, (_, index) => {
  const minutes = 9 * 60 + index * 30;

  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60
  ).padStart(2, "0")}`;
});

function dateFromUTC(iso) {
  return new Date(`${iso}T12:00:00Z`);
}

function shiftDate(iso, days) {
  const date = dateFromUTC(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function lagosDate() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) => parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function mondayOf(iso) {
  const weekday = dateFromUTC(iso).getUTCDay();
  return shiftDate(iso, -((weekday + 6) % 7));
}

function monthFirst(iso) {
  return `${iso.slice(0, 7)}-01`;
}

function formatDate(iso, options = { day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    ...options,
  }).format(dateFromUTC(iso));
}

function toMinutes(time) {
  const match = String(time || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

  if (!match) return NaN;

  let hour = Number(match[1]);
  const minute = Number(match[2]);

  if (minute > 59 || hour > 23) return NaN;

  if (match[3]) {
    if (hour < 1 || hour > 12) return NaN;

    hour =
      (hour % 12) +
      (match[3].toUpperCase() === "PM" ? 12 : 0);
  }

  return hour * 60 + minute;
}

function normalTime(time) {
  const value = toMinutes(time);
  if (!Number.isFinite(value)) return "";

  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(
    value % 60
  ).padStart(2, "0")}`;
}

function displayTime(time) {
  const value = toMinutes(time);
  if (!Number.isFinite(value)) return String(time || "");

  const hours = Math.floor(value / 60);

  return `${hours % 12 || 12}:${String(value % 60).padStart(2, "0")} ${
    hours < 12 ? "AM" : "PM"
  }`;
}

function liveDateAndTime(timestamp) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(timestamp));

  const get = (type) => parts.find((part) => part.type === type)?.value;

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

function slotEnd(slot) {
  const minutes =
    toMinutes(slot.time) + Number(slot.durationMinutes || 30);

  if (!Number.isFinite(minutes)) return "";

  return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(
    minutes % 60
  ).padStart(2, "0")}`;
}

function getProviderId(slot) {
  return String(slot?.provider_id ?? slot?.providerId ?? "");
}

function getServiceId(slot) {
  return String(slot?.service_id ?? slot?.serviceId ?? "");
}

function getRecordName(record) {
  return (
    record?.name ||
    record?.title ||
    record?.service_name ||
    record?.serviceName ||
    "Unnamed"
  );
}

function getRecordId(record) {
  return String(record?.id ?? record?._id ?? "");
}

function getSpecialty(record) {
  return (
    record?.specialty ||
    record?.speciality ||
    record?.department ||
    "Other"
  );
}

function getServiceProviderId(service) {
  return String(
    service?.provider_id ??
      service?.providerId ??
      service?.provider?.id ??
      ""
  );
}

function getSlotId(result) {
  const record = result?.data ?? result?.availability ?? result;
  return record?.id ?? record?._id ?? null;
}

// ============================================================
// STATUS STYLES
// ============================================================

const STATUS_CLASS = {
  available: "border-[#9edfc0] bg-[#daf7e7] text-[#16834a]",
  booked: "border-[#f5b2b2] bg-[#fee2e2] text-[#b91c1c]",
  unpublished: "border-[#d1d5db] bg-[#e5e7eb] text-[#4b5563]",
  blocked: "border-[#fdba74] bg-[#ffedd5] text-[#c2410c]",
  unavailable: "border-[#d1d5db] bg-[#f3f4f6] text-[#6b7280]",
};

const STATUS_LABEL = {
  available: "Available",
  booked: "Booked",
  unpublished: "Unpublished",
  blocked: "Blocked",
  unavailable: "Unavailable",
};

// Status is authoritative for blocked/booked. Publication must be explicitly
// true before a remaining available slot can be considered bookable.
function slotDisplayStatus(slot) {
  const status = String(slot?.status || "").trim().toLowerCase();
  if (status === "blocked") return "blocked";
  if (status === "booked") return "booked";

  const published = slot?.is_published === true || slot?.isPublished === true;
  if (slot?.is_published === false || slot?.isPublished === false) {
    return "unpublished";
  }
  if (status === "available" && published) return "available";
  return "unavailable";
}

function SlotStatusIcon({ status }) {
  if (status === "available") return <CheckCircle2 className="size-3.5 shrink-0" />;
  if (status === "booked") return <CalendarCheck2 className="size-3.5 shrink-0" />;
  if (status === "blocked") return <Ban className="size-3.5 shrink-0" />;
  if (status === "unpublished") return <EyeOff className="size-3.5 shrink-0" />;
  return <CircleHelp className="size-3.5 shrink-0" />;
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function AvailabilityManagementPage() {
  const live = usePinnorAdminData();

  const [selectedId, setSelectedId] = useState("");
  const [department, setDepartment] = useState("all");
  const [view, setView] = useState("week");
  const [anchor, setAnchor] = useState(lagosDate);
  const [dialog, setDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [draft, setDraft] = useState({
    date: "",
    time: "09:00",
    duration: 30,
    serviceId: "",
    visibility: "unpublished",
  });

  // ----------------------------------------------------------
  // LIVE PROVIDERS
  // ----------------------------------------------------------

  const providers = useMemo(() => {
    return (live.providers || [])
      .filter((record) => getRecordId(record))
      .map((record) => ({
        id: getRecordId(record),
        name: getRecordName(record),
        specialty: getSpecialty(record),
        record,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [live.providers]);

  const departments = useMemo(
    () =>
      [...new Set(providers.map((item) => item.specialty))].sort(),
    [providers]
  );

  const filteredProviders = useMemo(
    () =>
      providers.filter(
        (item) =>
          department === "all" || item.specialty === department
      ),
    [providers, department]
  );

  const effectiveId = filteredProviders.some(
    (item) => item.id === selectedId
  )
    ? selectedId
    : filteredProviders[0]?.id || "";

  const provider = filteredProviders.find(
    (item) => item.id === effectiveId
  );

  // Preserve providerId from the Edit Availability link.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get(
      "providerId"
    );

    if (id) setSelectedId(id);
  }, []);

  // ----------------------------------------------------------
  // REAL SERVICES
  // ----------------------------------------------------------

  const allServices = useMemo(
    () =>
      (live.services || []).filter((service) => getRecordId(service)),
    [live.services]
  );

  const providerServices = useMemo(() => {
    if (!provider) return [];

    const related = allServices.filter(
      (service) => getServiceProviderId(service) === provider.id
    );

    // Some backend service responses may not include provider_id.
    // In that case, use the provider's service ID references.
    if (related.length) return related;

    const providerServiceRefs = Array.isArray(
      provider.record?.services
    )
      ? provider.record.services
      : [];

    const providerServiceIds = new Set(
      providerServiceRefs
        .map((item) =>
          typeof item === "object"
            ? getRecordId(item)
            : String(item)
        )
        .filter(Boolean)
    );

    if (providerServiceIds.size) {
      return allServices.filter((service) =>
        providerServiceIds.has(getRecordId(service))
      );
    }

    // Do not silently associate unrelated services with a provider.
    return [];
  }, [provider, allServices]);

  // ----------------------------------------------------------
  // REAL BACKEND AVAILABILITY
  // The current public GET /api/availability only exposes published,
  // available slots. Other status colours appear if an authenticated
  // admin listing is connected to live.availability in the future.
  // ----------------------------------------------------------

  const slots = useMemo(() => {
    if (!provider) return [];

    return (live.availability || [])
      .filter(
        (slot) =>
          getProviderId(slot) === provider.id &&
          (slot.start_time || slot.startTime)
      )
      .map((slot) => {
        const startTime = slot.start_time || slot.startTime;
        const endTime = slot.end_time || slot.endTime;
        const { date, time } = liveDateAndTime(startTime);
        const duration =
          endTime && Number.isFinite(Date.parse(endTime))
            ? Math.round((Date.parse(endTime) - Date.parse(startTime)) / 60000)
            : 30;

        const displayStatus = slotDisplayStatus(slot);
        return {
          id: getRecordId(slot),
          date,
          time,
          durationMinutes: duration > 0 ? duration : 30,
          status: displayStatus,
          bookable: displayStatus === "available",
          serviceId: getServiceId(slot),
        };
      })
      .filter((slot) => slot.id && slot.time)
      .sort((a, b) =>
        `${a.date}|${a.time}`.localeCompare(`${b.date}|${b.time}`)
      );
  }, [provider, live.availability]);

  const summary = useMemo(() => ({
    total: slots.length,
    available: slots.filter((slot) => slot.status === "available").length,
    booked: slots.filter((slot) => slot.status === "booked").length,
    unpublished: slots.filter((slot) => slot.status === "unpublished").length,
    blocked: slots.filter((slot) => slot.status === "blocked").length,
  }), [slots]);

  // ----------------------------------------------------------
  // CALENDAR NAVIGATION
  // ----------------------------------------------------------

  const weekStart = mondayOf(anchor);

  const displayedDates =
    view === "day"
      ? [anchor]
      : Array.from({ length: 7 }, (_, index) =>
          shiftDate(weekStart, index)
        );

  const visibleTimes = [
    ...new Set([...BASE_TIMES, ...slots.map((slot) => slot.time)]),
  ]
    .filter(Boolean)
    .sort((a, b) => toMinutes(a) - toMinutes(b));

  function move(direction) {
    if (view === "day") {
      setAnchor(shiftDate(anchor, direction));
      return;
    }

    if (view === "week") {
      setAnchor(shiftDate(anchor, direction * 7));
      return;
    }

    const date = dateFromUTC(monthFirst(anchor));
    date.setUTCMonth(date.getUTCMonth() + direction);
    setAnchor(date.toISOString().slice(0, 10));
  }

  // ----------------------------------------------------------
  // CREATE SLOT
  // ----------------------------------------------------------

  function openEditor(date, time) {
    if (!provider) return;

    setError("");
    setNotice("");

    setDraft({
      date: date || anchor,
      time: normalTime(time || "09:00"),
      duration: 30,
      serviceId: providerServices[0]
        ? getRecordId(providerServices[0])
        : "",
      visibility: "unpublished",
    });

    setDialog(true);
  }

  async function saveSlot(event) {
    event.preventDefault();

    if (!provider) {
      setError("Select a provider first.");
      return;
    }

    const date = draft.date;
    const time = normalTime(draft.time);
    const duration = Number(draft.duration);

    if (
      !date ||
      !time ||
      ![15, 30, 45, 60].includes(duration)
    ) {
      setError("Choose a valid date, time and duration.");
      return;
    }

    if (!draft.serviceId) {
      setError("Select a service for this appointment slot.");
      return;
    }

    if (date < lagosDate()) {
      setError("Appointment slots cannot be created in the past.");
      return;
    }

    if (
      providerServices.every(
        (service) => getRecordId(service) !== draft.serviceId
      )
    ) {
      setError("The selected service does not belong to this provider.");
      return;
    }

    const startMinutes = toMinutes(time);
    const endMinutes = startMinutes + duration;

    const clash = slots.some((slot) => {
      if (slot.date !== date) return false;

      const otherStart = toMinutes(slot.time);
      const otherEnd =
        otherStart + Number(slot.durationMinutes || 30);

      return startMinutes < otherEnd && otherStart < endMinutes;
    });

    if (clash) {
      setError("This slot overlaps an existing appointment slot.");
      return;
    }

    // Lagos is UTC+1. Convert the selected local time to UTC ISO.
    const startDateTime = new Date(
      `${date}T${time}:00+01:00`
    );

    const endDateTime = new Date(
      startDateTime.getTime() + duration * 60000
    );

    if (
      Number.isNaN(startDateTime.getTime()) ||
      Number.isNaN(endDateTime.getTime())
    ) {
      setError("The selected date or time is invalid.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const created = await pinnorAdminMutation({
        resource: "availability",
        method: "POST",
        data: {
          providerId: provider.id,
          serviceId: draft.serviceId,
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
        },
      });

      // The API creates the slot first. Publish it only when requested.
      if (draft.visibility === "available") {
        const createdId = getSlotId(created);

        if (!createdId) {
          throw new Error(
            "The slot was created, but the backend did not return its ID. Publish it from the backend Admin tools."
          );
        }

        await pinnorAdminMutation({
          resource: "availability",
          method: "PATCH",
          id: String(createdId),
          action: "publish",
        });
      }

      setDialog(false);
      setAnchor(date);

      setNotice(
        draft.visibility === "available"
          ? "Appointment slot created and published successfully."
          : "Appointment slot created. It has not been published."
      );

      live.refresh();
    } catch (requestError) {
      setError(
        requestError?.message ||
          "Unable to create the appointment slot."
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------------------------
  // MONTH CALENDAR
  // ----------------------------------------------------------

  const firstOfMonth = monthFirst(anchor);
  const monthStart = mondayOf(firstOfMonth);

  const monthDates = Array.from({ length: 42 }, (_, index) =>
    shiftDate(monthStart, index)
  );

  // ----------------------------------------------------------
  // UI
  // ----------------------------------------------------------

  return (
    <div className="px-5 py-8 sm:px-8 lg:px-10">
      {/* HEADING */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold text-[#171717]">
            Availability Management
          </h1>

          <p className="mt-1 text-[14px] text-[#666]">
            Create and manage appointment slots for your specialists.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor(anchor, "09:00")}
          disabled={!provider || live.loading || providerServices.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0cad4a] px-5 py-3 text-[14px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="size-4" />
          New Slot
        </button>
      </div>

      {/* BACKEND DATA NOTICE */}
      <div className="mt-5 rounded-lg border border-[#c7e5d2] bg-[#f4fbf6] px-4 py-3 text-[13px] text-[#4b6e5a]">
        The calendar uses each slot’s backend <code>status</code> and
        <code> is_published</code> fields. The current public availability
        endpoint only lists published, available slots, so booked, blocked,
        and unpublished entries cannot appear until an authenticated Admin
        endpoint supplies those records. Unknown publication states are
        treated as unavailable, never as bookable.
      </div>

      {notice && (
        <p role="status" className="mt-3 text-[13px] text-[#0b9045]">
          {notice}
        </p>
      )}

      {live.error && (
        <p role="alert" className="mt-3 text-[13px] text-[#b45309]">
          Backend data warning: {live.error}
        </p>
      )}

      {live.loading && (
        <p className="mt-4 text-[13px] text-[#777]">
          Loading providers, services and availability...
        </p>
      )}

      {/* STATISTICS — counts reflect returned slots only */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { value: summary.available, title: "Published and available", tone: STATUS_CLASS.available },
          { value: summary.booked, title: "Booked", tone: STATUS_CLASS.booked },
          { value: summary.unpublished, title: "Unpublished", tone: STATUS_CLASS.unpublished },
          { value: summary.blocked, title: "Blocked", tone: STATUS_CLASS.blocked },
        ].map((card) => (
          <div key={card.title} className={`rounded-xl border p-4 ${card.tone}`}>
            <p className="text-[28px] font-bold">{card.value}</p>
            <p className="mt-1 text-[14px] font-semibold">{card.title}</p>
            <p className="mt-1 text-[11px]">Of slots returned by the backend</p>
          </div>
        ))}
      </div>

      {/* FILTERS */}
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-4">
          <label className="block text-[13px] font-medium text-[#666]">
            Department

            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="mt-2 block h-11 min-w-[190px] rounded-lg border border-[#d6d6d6] bg-white px-3 text-[13px] text-[#444]"
            >
              <option value="all">All Departments</option>

              {departments.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[13px] font-medium text-[#666]">
            Specialist

            <select
              value={effectiveId}
              onChange={(event) => setSelectedId(event.target.value)}
              className="mt-2 block h-11 min-w-[220px] rounded-lg border border-[#d6d6d6] bg-white px-3 text-[13px] text-[#444]"
            >
              {filteredProviders.length === 0 && (
                <option value="">No providers found</option>
              )}

              {filteredProviders.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="inline-flex overflow-hidden rounded-lg border border-[#dedede]">
          {["week", "day", "month"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setView(option)}
              className={`px-5 py-2.5 text-[13px] font-semibold capitalize ${
                view === option
                  ? "bg-[#0cad4a] text-white"
                  : "bg-white text-[#666] hover:bg-[#f5faf7]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {provider && providerServices.length === 0 && (
        <p className="mt-4 rounded-lg border border-[#f0d7a7] bg-[#fff9ed] p-3 text-[13px] text-[#93651a]">
          No services linked to this provider were found in the backend
          response. A slot cannot be created until a valid provider service is
          available.
        </p>
      )}

      {/* CALENDAR HEADER */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CalendarDays className="size-5 text-[#0cad4a]" />

          <h2 className="text-[17px] font-bold text-[#333]">
            {view === "month"
              ? formatDate(anchor, {
                  month: "long",
                  year: "numeric",
                })
              : view === "week"
                ? `${formatDate(weekStart)} ${formatDate(
                    shiftDate(weekStart, 6),
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}`
                : formatDate(anchor, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous period"
            className="rounded-lg border p-2 hover:bg-[#effaf3]"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            type="button"
            onClick={() => setAnchor(lagosDate())}
            className="rounded-lg border px-4 py-2 text-[13px]"
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next period"
            className="rounded-lg border p-2 hover:bg-[#effaf3]"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      {/* CALENDAR */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#d7d7d7] bg-white">
        {view === "month" ? (
          <div className="grid grid-cols-7">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (day) => (
                <div
                  key={day}
                  className="border-b bg-[#fafafa] py-3 text-center text-[12px] font-bold text-[#666]"
                >
                  {day}
                </div>
              )
            )}

            {monthDates.map((day) => {
              const todaysSlots = slots.filter(
                (slot) => slot.date === day
              );

              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => {
                    setAnchor(day);
                    setView("day");
                  }}
                  className={`min-h-[100px] border-b border-r p-2 text-left hover:bg-[#f2faf5] ${
                    day.slice(0, 7) !== firstOfMonth.slice(0, 7)
                      ? "bg-[#fafafa] text-[#bbb]"
                      : "text-[#333]"
                  }`}
                >
                  <span className="text-[12px] font-semibold">
                    {Number(day.slice(8))}
                  </span>

                  {todaysSlots.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1">
                      {Object.keys(STATUS_LABEL)
                        .filter((status) => todaysSlots.some((slot) => slot.status === status))
                        .map((status) => {
                          const count = todaysSlots.filter((slot) => slot.status === status).length;
                          return (
                            <span key={status} className={`rounded-md border px-1.5 py-0.5 text-[10px] ${STATUS_CLASS[status]}`}>
                              {count} {STATUS_LABEL[status]}
                            </span>
                          );
                        })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="max-h-[700px] overflow-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-[#ddd]">
                  <th className="w-[92px] px-3 py-4 text-[12px] font-semibold text-[#555]">
                    Time
                  </th>

                  {displayedDates.map((day) => (
                    <th
                      key={day}
                      className="min-w-[118px] px-2 py-4 text-[12px] font-semibold text-[#555]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setAnchor(day);
                          setView("day");
                        }}
                        className="hover:text-[#0cad4a]"
                      >
                        {formatDate(day, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleTimes.map((time) => (
                  <tr
                    key={time}
                    className="border-b border-[#e5e5e5] last:border-b-0"
                  >
                    <th className="whitespace-nowrap px-3 py-4 text-[12px] font-medium text-[#555]">
                      {displayTime(time)}
                    </th>

                    {displayedDates.map((date) => {
                      const cellSlots = slots.filter(
                        (item) => item.date === date && item.time === time
                      );

                      return (
                        <td key={date} className="px-1.5 py-2 align-top">
                          {cellSlots.length > 0 ? (
                            <div className="space-y-1">
                              {cellSlots.map((slot) => (
                                <div
                                  key={slot.id}
                                  title={`${STATUS_LABEL[slot.status]} — ${displayTime(slot.time)} to ${displayTime(slotEnd(slot))}. ${slot.bookable ? "Published and available." : "Not bookable."}`}
                                  aria-label={`${STATUS_LABEL[slot.status]} slot; ${slot.bookable ? "bookable" : "not bookable"}`}
                                  className={`flex min-h-[56px] w-full flex-col items-start justify-center rounded-lg border px-2 py-1.5 text-left text-[11px] ${STATUS_CLASS[slot.status]}`}
                                >
                                  <span className="flex items-center gap-1 font-semibold">
                                    <SlotStatusIcon status={slot.status} />
                                    {STATUS_LABEL[slot.status]}
                                  </span>
                                  <span className="mt-1 whitespace-nowrap text-[10px]">
                                    {displayTime(slot.time)} - {displayTime(slotEnd(slot))}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!provider || providerServices.length === 0}
                              onClick={() => openEditor(date, time)}
                              aria-label={`Add slot ${date} at ${time}`}
                              className="min-h-[56px] w-full rounded-lg border border-[#dedede] bg-[#f5f4f4] text-[13px] text-[#aaa] hover:border-[#0cad4a] hover:bg-[#f1faf4] disabled:cursor-default"
                            >
                              +
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* LEGEND */}
      <div className="mt-4 flex flex-wrap items-center gap-5 text-[12px] text-[#666]">
        {[
          ["available", "Available and published"],
          ["booked", "Booked"],
          ["unpublished", "Unpublished"],
          ["blocked", "Blocked"],
        ].map(([status, label]) => (
          <span key={status} className="flex items-center gap-2">
            <span className={`inline-block size-3 rounded-full border ${STATUS_CLASS[status]}`} />
            {label}
          </span>
        ))}
      </div>

      {/* BACK */}
      <Link
        href="/admin/availability"
        className="mt-9 inline-flex items-center gap-2 rounded-full border border-[#9edfc0] px-5 py-2 text-[13px] font-semibold text-[#0cad4a]"
      >
        <ArrowLeft className="size-4" />
        Back to Availability
      </Link>

      {/* CREATE SLOT MODAL */}
      {dialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setDialog(false);
            }
          }}
        >
          <form
            onSubmit={saveSlot}
            role="dialog"
            aria-modal="true"
            aria-label="New appointment slot"
            className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-bold">
                New Appointment Slot
              </h2>

              <button
                type="button"
                disabled={saving}
                onClick={() => setDialog(false)}
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="mt-2 text-[13px] text-[#777]">
              This slot will be created using the selected provider and service
              IDs from the backend.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-[13px] font-semibold">
                Date

                <input
                  type="date"
                  required
                  min={lagosDate()}
                  value={draft.date}
                  disabled={saving}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      date: event.target.value,
                    }))
                  }
                  className="mt-2 h-11 w-full rounded-lg border px-3 font-normal"
                />
              </label>

              <label className="text-[13px] font-semibold">
                Start time

                <input
                  type="time"
                  required
                  value={draft.time}
                  disabled={saving}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      time: event.target.value,
                    }))
                  }
                  className="mt-2 h-11 w-full rounded-lg border px-3 font-normal"
                />
              </label>

              <label className="text-[13px] font-semibold">
                Duration

                <select
                  value={draft.duration}
                  disabled={saving}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      duration: Number(event.target.value),
                    }))
                  }
                  className="mt-2 h-11 w-full rounded-lg border px-3 font-normal"
                >
                  {[15, 30, 45, 60].map((duration) => (
                    <option key={duration} value={duration}>
                      {duration} minutes
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-[13px] font-semibold">
                Service

                <select
                  required
                  value={draft.serviceId}
                  disabled={saving || providerServices.length === 0}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      serviceId: event.target.value,
                    }))
                  }
                  className="mt-2 h-11 w-full rounded-lg border px-3 font-normal"
                >
                  <option value="">Select service</option>

                  {providerServices.map((service) => (
                    <option
                      key={getRecordId(service)}
                      value={getRecordId(service)}
                    >
                      {getRecordName(service)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-[13px] font-semibold sm:col-span-2">
                Visibility

                <select
                  value={draft.visibility}
                  disabled={saving}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      visibility: event.target.value,
                    }))
                  }
                  className="mt-2 h-11 w-full rounded-lg border px-3 font-normal"
                >
                  <option value="unpublished">
                    Create without publishing
                  </option>

                  <option value="available">
                    Publish immediately
                  </option>
                </select>
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-[13px] text-red-600"
              >
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setDialog(false)}
                className="rounded-full border px-5 py-2 text-[13px] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || providerServices.length === 0}
                className="rounded-full bg-[#0cad4a] px-5 py-2 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Create Slot"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
