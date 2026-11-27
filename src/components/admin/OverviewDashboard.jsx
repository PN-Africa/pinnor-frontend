"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  MoreHorizontal,
  Plus,
  Stethoscope,
  UsersRound,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
import { usePinnorAdminAppointments } from "@/lib/use-pinnor-admin-appointments";

const COLORS = {
  green: "#0eb55a",
  blue: "#21a8ed",
  orange: "#e0a044",
  grey: "#98a2b3",
  red: "#cf321b",
};

function dateKey(value) {
  const match = String(value || "").match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
}

function lagosParts(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

function normalizeTime(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return "";

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (minute > 59 || hour > 23) return "";

  if (match[3]) {
    if (hour < 1 || hour > 12) return "";
    hour = (hour % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0);
  }

  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function timeLabel(value) {
  const normalized = normalizeTime(value);
  if (!normalized) return String(value || "Not recorded");

  const [hour, minute] = normalized.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

function dateLabel(value, weekday = false) {
  const key = dateKey(value);
  if (!key) return "Not recorded";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    ...(weekday ? { weekday: "short" } : {}),
    year: "numeric",
  }).format(new Date(`${key}T12:00:00Z`));
}

function weekDates(today) {
  if (!today) return [];
  const result = [];

  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(`${today}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - i);
    result.push(date.toISOString().slice(0, 10));
  }

  return result;
}

function bookingStatus(value) {
  return String(value || "pending").trim().toLowerCase();
}

function classifyAdminSlot(slot) {
  const status = String(slot.status || "").trim().toLowerCase();
  const published = slot.is_published ?? slot.isPublished;

  // A booked or blocked slot is never counted as available.
  if (["booked", "reserved"].includes(status)) return "booked";
  if (["blocked", "inactive"].includes(status)) return "blocked";
  if (status === "unpublished" || published === false) return "unpublished";
  if (["available", "published"].includes(status)) return "available";

  // Unknown states must never inflate the available count.
  return "other";
}

function StatusPill({ status }) {
  const color =
    {
      confirmed: "bg-[#ddf8e7] text-[#148f4a]",
      completed: "bg-[#fff0d9] text-[#99631b]",
      cancelled: "bg-[#fce0de] text-[#b73b2c]",
    }[status] || "bg-[#edf0f4] text-[#5d6774]";

  const label = status || "pending";
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${color}`}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

function SummaryCard({ title, count, footer, href, tint, icon: Icon }) {
  return (
    <Link href={href} className={`block min-w-0 rounded-[15px] border border-[#e5e3e5] p-4 transition hover:shadow-sm ${tint}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-medium text-[#858585]">{title}</span>
        <span className="rounded-full bg-white/65 p-2 text-[#7b8b82]"><Icon className="size-5" /></span>
      </div>
      <p className="mt-1 text-[30px] font-bold leading-none text-[#454545]">
        {typeof count === "number" ? String(count).padStart(2, "0") : count}
      </p>
      <p className="mt-3 text-[11px] font-medium text-[#75957b]">{footer}</p>
    </Link>
  );
}

function DoughnutCard({ title, subtitle, values }) {
  const total = values.reduce((sum, item) => sum + item.value, 0);
  let cursor = 0;

  const stops = values.map((item) => {
    const start = cursor;
    cursor += total ? (item.value / total) * 100 : 0;
    return `${item.color} ${start}% ${cursor}%`;
  });

  return (
    <section className="min-w-0 rounded-[16px] border border-[#d7d7d7] bg-white p-5">
      <h2 className="text-[15px] font-bold text-[#303030]">{title}</h2>
      <p className="mt-0.5 text-[12px] text-[#888]">{subtitle}</p>

      <div className="mt-6 flex flex-wrap items-center gap-6">
        <div
          role="img"
          aria-label={total ? values.map((item) => `${item.name}: ${item.value}`).join(", ") : "No data"}
          className="relative size-[140px] shrink-0 rounded-full"
          style={{ background: total ? `conic-gradient(${stops.join(", ")})` : "#e9ebed" }}
        >
          <div className="absolute inset-[27px] rounded-full bg-white" />
        </div>

        <div className="min-w-[160px] flex-1 space-y-3">
          {values.map((item) => (
            <div key={item.name} className="grid grid-cols-[12px_minmax(0,1fr)_auto_auto] items-center gap-2 text-[12px]">
              <span className="size-3 rounded-[3px]" style={{ background: item.color }} />
              <span className="text-[#666]">{item.name}</span>
              <span className="font-semibold text-[#333]">{item.value}</span>
              <span className="w-10 text-right text-[#888]">{total ? Math.round((item.value / total) * 100) : 0}%</span>
            </div>
          ))}
          {!total && <p className="text-xs text-[#999]">No records yet</p>}
        </div>
      </div>
    </section>
  );
}

function WeeklyChart({ dates, bookings, failed = false }) {
  const counts = dates.map((date) =>
    bookings.filter((booking) => {
      const createdAt =
        booking.created_at ||
        booking.createdAt ||
        booking.bookedAt ||
        booking.confirmedAt ||
        booking.confirmed_at;
      if (!createdAt) return false;
      return lagosParts(createdAt)?.date === date;
    }).length
  );

  const maxCount = Math.max(1, ...counts);
  const total = counts.reduce((sum, count) => sum + count, 0);
  const missingTimestamps = bookings.filter(
    (booking) =>
      !(booking.created_at || booking.createdAt || booking.bookedAt || booking.confirmedAt || booking.confirmed_at)
  ).length;

  return (
    <section className="mt-5 rounded-[16px] border border-[#d7d7d7] bg-white p-5">
      <h2 className="text-[16px] font-bold text-[#303030]">Bookings in the Last 7 Days</h2>
      <p className="mt-1 text-[12px] text-[#888]">
        {dates.length ? `${dateLabel(dates[0])} to ${dateLabel(dates[dates.length - 1])}` : "Loading dates..."}
      </p>

      <div className="mt-6 flex items-end gap-3">
        <div className="flex h-[220px] w-7 shrink-0 flex-col justify-between pb-1 text-right text-[11px] text-[#888]">
          <span>{maxCount}</span><span>{Math.round(maxCount * 0.75)}</span><span>{Math.round(maxCount * 0.5)}</span><span>{Math.round(maxCount * 0.25)}</span><span>0</span>
        </div>

        <div className="relative h-[220px] min-w-0 flex-1 border-b border-[#bfc7c2]">
          {[0, 25, 50, 75, 100].map((value) => (
            <div key={value} className="absolute left-0 right-0 border-t border-[#e9e9e9]" style={{ bottom: `${value}%` }} />
          ))}
          <div className="relative z-10 flex h-full items-end justify-around gap-2 px-2 sm:gap-4">
            {dates.map((date, index) => {
              const count = counts[index];
              const height = count > 0 ? Math.max((count / maxCount) * 100, 8) : 0;
              return (
                <div key={date} className="flex h-full min-w-0 flex-1 items-end justify-center">
                  <div
                    className="relative w-full max-w-[70px] rounded-t-[5px] bg-[#3c7d5b] transition-all duration-300"
                    style={{ height: `${height}%` }}
                    title={`${count} booking${count === 1 ? "" : "s"} on ${dateLabel(date)}`}
                  >
                    {count > 0 && <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[12px] font-semibold text-[#3c7d5b]">{count}</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {failed ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <p className="rounded-md bg-white/90 px-3 py-2 text-center text-[12px] text-amber-700">Live booking data unavailable.</p>
            </div>
          ) : total === 0 ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <p className="rounded-md bg-white/90 px-3 py-2 text-center text-[12px] text-[#888]">No bookings with recorded creation dates in the last 7 days.</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex justify-around gap-2 pl-10">
        {dates.map((date) => (
          <span key={date} className="min-w-0 flex-1 text-center text-[11px] text-[#777]">
            {new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`))}
          </span>
        ))}
      </div>

      <div className="mt-5 border-t border-[#efefef] pt-4">
        <p className="text-[12px] font-medium text-[#555]">
          {failed ? "Weekly booking total unavailable." : `Total bookings created this week: ${total}`}
        </p>
        {missingTimestamps > 0 && (
          <p className="mt-2 text-[11px] text-[#999]">
            {missingTimestamps} booking(s) without a recorded creation timestamp cannot be placed accurately on this chart.
          </p>
        )}
      </div>
    </section>
  );
}

const ACTIONS = [
  { label: "Add Provider", href: "/admin/providers/new" },
  { label: "Add Service", href: "/admin/services" },
  { label: "Add Availability", href: "/admin/providers/new?mode=availability" },
  { label: "View Bookings", href: "/admin/bookings" },
  { label: "Publish Slot", href: "/admin/availability" },
];

export default function OverviewDashboard() {
  const live = usePinnorAdminData();
  const adminBookings = usePinnorAdminAppointments();
  const rawAppointments = adminBookings.appointments || [];
  const [now, setNow] = useState(null);
  const [adminAvailability, setAdminAvailability] = useState([]);
  const [adminAvailabilityLoading, setAdminAvailabilityLoading] = useState(true);
  const [adminAvailabilityError, setAdminAvailabilityError] = useState("");

  // This read-only endpoint includes booked, unpublished and blocked slots.
  // The public availability endpoint cannot produce an Admin status breakdown.
  useEffect(() => {
    const controller = new AbortController();

    async function loadAdminAvailability() {
      try {
        const response = await fetch("/api/pinnor/admin/availability/all", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.success !== true || !Array.isArray(result.data)) {
          throw new Error(
            result?.message || result?.error || "Unable to load Admin availability."
          );
        }
        setAdminAvailability(result.data);
        setAdminAvailabilityError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setAdminAvailabilityError(error?.message || "Unable to load Admin availability.");
      } finally {
        if (!controller.signal.aborted) setAdminAvailabilityLoading(false);
      }
    }

    loadAdminAvailability();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const providers = Array.isArray(live.providers) ? live.providers : [];
  const services = Array.isArray(live.services) ? live.services : [];

  const providerMap = useMemo(
    () => new Map(providers.map((provider) => [String(provider.id), provider])),
    [providers]
  );
  const serviceMap = useMemo(
    () => new Map(services.map((service) => [String(service.id), service])),
    [services]
  );

  const appointments = useMemo(
    () =>
      rawAppointments.map((item) => {
        const provider = item.provider || providerMap.get(String(item.provider_id ?? item.providerId ?? ""));
        const service = item.service || serviceMap.get(String(item.service_id ?? item.serviceId ?? ""));
        return {
          ...item,
          reference: item.booking_reference || item.reference || String(item.id || "—"),
          patient: {
            fullName: item.patient_name || item.patient?.fullName || item.patient?.name || "Not recorded",
          },
          provider: { ...(provider || {}), name: provider?.name || item.provider?.name || "Not recorded" },
          service: { ...(service || {}), name: service?.name || item.service?.name || "Not recorded" },
          date: item.appointment_date || item.date || item.slot_date || "",
          time: item.start_time || item.startTime || item.time || "",
        };
      }),
    [rawAppointments, providerMap, serviceMap]
  );

  const slotCounts = useMemo(() => {
    const counts = { available: 0, unpublished: 0, booked: 0, blocked: 0, other: 0 };
    for (const slot of adminAvailability) {
      counts[classifyAdminSlot(slot)] += 1;
    }
    return counts;
  }, [adminAvailability]);

  const bookingCounts = useMemo(() => {
    const counts = { confirmed: 0, completed: 0, cancelled: 0, other: 0 };
    appointments.forEach((item) => {
      const status = bookingStatus(item.status);
      if (status === "confirmed") counts.confirmed += 1;
      else if (status === "completed") counts.completed += 1;
      else if (status === "cancelled" || status === "canceled") counts.cancelled += 1;
      else counts.other += 1;
    });
    return counts;
  }, [appointments]);

  const bookingSegments = [
    { name: "Confirmed", value: bookingCounts.confirmed, color: COLORS.green },
    { name: "Completed", value: bookingCounts.completed, color: COLORS.orange },
    { name: "Cancelled", value: bookingCounts.cancelled, color: COLORS.red },
    ...(bookingCounts.other ? [{ name: "Other", value: bookingCounts.other, color: "#98a2b3" }] : []),
  ];

  const slotSegments = [
    { name: "Available", value: slotCounts.available, color: COLORS.green },
    { name: "Unpublished", value: slotCounts.unpublished, color: COLORS.blue },
    { name: "Booked", value: slotCounts.booked, color: COLORS.orange },
    ...(slotCounts.blocked ? [{ name: "Blocked", value: slotCounts.blocked, color: COLORS.grey }] : []),
    ...(slotCounts.other ? [{ name: "Other", value: slotCounts.other, color: "#64748b" }] : []),
  ];

  const recent = useMemo(
    () =>
      [...appointments]
        .filter((item) => item.reference && item.reference !== "—")
        .sort((a, b) => {
          const aDate = new Date(a.created_at || a.updated_at || 0).getTime();
          const bDate = new Date(b.created_at || b.updated_at || 0).getTime();
          return bDate - aDate;
        })
        .slice(0, 5),
    [appointments]
  );

  const today = now ? lagosParts(now)?.date : "";
  const days = weekDates(today);

  const hour = now
    ? Number(new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        hourCycle: "h23",
        timeZone: "Africa/Lagos",
      }).format(now))
    : null;

  const greeting = hour === null ? "Welcome" : hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  const fetching = live.loading || adminBookings.loading || adminAvailabilityLoading;
  const apiIssues = Boolean(
    live.error ||
    adminBookings.error ||
    adminAvailabilityError ||
    Object.values(live.errors || {}).some(Boolean)
  );

  const bookingDataFailed = Boolean(adminBookings.error);
  const availabilityFailed = Boolean(adminAvailabilityError);
  const showAnalytics = true;

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-7 lg:px-9">
      <header>
        <h1 className="text-[27px] font-bold text-[#171717]">{greeting}, Admin <span aria-hidden="true"></span></h1>
        <p className="mt-1 text-[14px] tracking-[0.3px] text-[#555]">
          {showAnalytics ? "Here's what is happening with Pinnor today." : "Set up your first slots to start receiving bookings."}
        </p>
      </header>

      {apiIssues && !fetching && (
        <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-900">
          Some live backend data could not be loaded. Failed sections are shown as unavailable, not as confirmed zeroes.
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard
          title="Healthcare Providers"
          count={live.loading || live.errors?.providers ? "—" : providers.length}
          footer="View providers"
          href="/admin/providers"
          icon={UsersRound}
          tint="bg-[#fbf3fd]"
        />
        <SummaryCard
          title="Services"
          count={live.loading || live.errors?.services ? "—" : services.length}
          footer="View services"
          href="/admin/services"
          icon={Stethoscope}
          tint="bg-[#f1fff7]"
        />
        <SummaryCard
          title="Available Slots"
          count={adminAvailabilityLoading || availabilityFailed ? "—" : slotCounts.available}
          footer="Publish a slot"
          href="/admin/availability"
          icon={CalendarDays}
          tint="bg-[#fff9f0]"
        />
        <SummaryCard
          title="Total Bookings"
          count={adminBookings.loading || bookingDataFailed ? "—" : appointments.length}
          footer="View bookings"
          href="/admin/bookings"
          icon={ClipboardList}
          tint="bg-[#fff3fa]"
        />
      </div>

      {showAnalytics && (
        <>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <DoughnutCard
              title="Bookings by status"
              subtitle={bookingDataFailed ? "Live appointment data unavailable" : "Live backend appointment records"}
              values={bookingDataFailed ? bookingSegments.map((segment) => ({ ...segment, value: 0 })) : bookingSegments}
            />
            <DoughnutCard
              title="Slots by availability"
              subtitle={availabilityFailed ? "Admin availability data unavailable" : adminAvailabilityLoading ? "Loading all Admin availability records..." : "All Admin availability records"}
              values={availabilityFailed || adminAvailabilityLoading ? slotSegments.map((segment) => ({ ...segment, value: 0 })) : slotSegments}
            />
          </div>

          <WeeklyChart dates={days} bookings={bookingDataFailed ? [] : appointments} failed={bookingDataFailed} />

          <section className="mt-6">
            <h2 className="text-[16px] font-bold text-[#222]">Quick Actions</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {ACTIONS.map((item) => (
                <Link key={item.label} href={item.href} className="flex min-h-11 items-center gap-2 rounded-[6px] bg-[#e9f7ef] px-3 text-[12px] font-semibold text-[#2b4435] hover:bg-[#d5f2df]">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#0cad4a] text-white"><Plus className="size-4" /></span>
                  {item.label}
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[16px] font-bold text-[#222]">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-[12px] text-[#777] hover:text-[#0cad4a">View all →</Link>
        </div>

        <div className="overflow-hidden rounded-[15px] border border-[#d7d7d7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[790px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#dedede] bg-[#fafafa] text-[11px] font-semibold text-[#444]">
                  <th className="px-4 py-4">Booking reference</th>
                  <th className="px-4 py-4">Patient name</th>
                  <th className="px-4 py-4">Service</th>
                  <th className="px-4 py-4">Provider</th>
                  <th className="px-4 py-4">Date &amp; Time</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminBookings.loading ? (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-[13px] text-[#888]">Loading live bookings...</td></tr>
                ) : bookingDataFailed ? (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-[13px] text-amber-700">Unable to load bookings. Please refresh and try again.</td></tr>
                ) : recent.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <CalendarDays className="size-5 text-[#0cad4a]" />
                        <div className="text-left">
                          <p className="text-[13px] font-medium text-[#555]">No bookings yet</p>
                          <p className="text-[12px] text-[#888]">Publish slots so patients can book.</p>
                        </div>
                        <Link href="/admin/availability" className="rounded-md bg-[#0cad4a] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#098e3e]">Publish slot</Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  recent.map((item) => {
                    const status = bookingStatus(item.status);
                    const patient = item.patient?.fullName || "Not recorded";
                    return (
                      <tr key={item.reference} className="border-b border-[#e5e5e5] last:border-0">
                        <td className="px-4 py-4 text-[11px] text-[#666]">{item.reference}</td>
                        <td className="px-4 py-4 text-[12px] text-[#555]">{patient}</td>
                        <td className="px-4 py-4 text-[12px] text-[#555]">{item.service?.name || "Not recorded"}</td>
                        <td className="px-4 py-4 text-[12px] text-[#555]">{item.provider?.name || "Not recorded"}</td>
                        <td className="px-4 py-4 text-[11px] text-[#666]">
                          <span className="block">{dateLabel(item.date)}</span>
                          <span className="block">{timeLabel(item.time)}</span>
                        </td>
                        <td className="px-4 py-4"><StatusPill status={status} /></td>
                        <td className="px-4 py-4 text-center">
                          <Link
                            href={`/admin/bookings/${encodeURIComponent(item.reference)}`}
                            title="View booking details"
                            aria-label={`View booking ${item.reference}`}
                            className="inline-flex size-8 items-center justify-center rounded-md hover:bg-[#e8f7ed]"
                          >
                            <MoreHorizontal className="size-5 text-[#666]" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <p className="mt-4 text-[11px] leading-5 text-[#888]">
        Dashboard figures use live backend appointments, providers, services and Admin availability. Weekly booking activity is based on backend creation timestamps where available.
      </p>
    </main>
  );
}
