
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  Download,
  MoreHorizontal,
  Search,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
import { usePinnorAdminAppointments } from "@/lib/use-pinnor-admin-appointments";

const INPUT =
  "h-[48px] w-full rounded-[9px] border border-[#d8d8d8] bg-white px-4 text-[13px] text-[#444] outline-none focus:border-[#0cad4a]";

function dateKey(value) {
  const text = String(value || "");
  return /^\d{4}-\d{2}-\d{2}/.test(text)
    ? text.slice(0, 10)
    : "";
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateLabel(value) {
  const key = dateKey(value);

  if (!key) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${key}T12:00:00Z`));
}

function timeLabel(value) {
  const text = String(value || "").trim();

  const match = text.match(
    /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i
  );

  if (!match) return text || "—";

  let hour = Number(match[1]);
  const minute = Number(match[2]);

  if (minute > 59 || hour > 23) return text;

  if (match[3]) {
    if (hour < 1 || hour > 12) return text;

    hour =
      (hour % 12) +
      (match[3].toUpperCase() === "PM" ? 12 : 0);
  }

  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${
    hour < 12 ? "AM" : "PM"
  }`;
}

function statusLabel(status) {
  const value = String(status || "pending").toLowerCase();

  return value.charAt(0).toUpperCase() + value.slice(1);
}

const STATUS_STYLES = {
  confirmed: "bg-[#dbf7e7] text-[#12944a]",
  completed: "bg-[#e7edf9] text-[#4c69a9]",
  cancelled: "bg-[#fbe1e1] text-[#c74646]",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${
        STATUS_STYLES[status] ||
        "bg-[#f5eedf] text-[#926d26]"
      }`}
    >
      {statusLabel(status)}
    </span>
  );
}

function csvCell(value) {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replaceAll('"', '""')}"`;
}

export default function BookingsTable() {
  const {
    appointments = [],
    loading: appointmentsLoading,
    error: appointmentsError,
    refresh,
  } = usePinnorAdminAppointments();

  const {
    providers = [],
    services: backendServices = [],
    loading: resourcesLoading,
  } = usePinnorAdminData();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [service, setService] = useState("all");
  const [dateRange, setDateRange] = useState("all");

  const providerMap = useMemo(
    () =>
      new Map(
        providers.map((provider) => [
          String(provider.id),
          provider.name || "Not specified",
        ])
      ),
    [providers]
  );

  const serviceMap = useMemo(
    () =>
      new Map(
        backendServices.map((item) => [
          String(item.id),
          item.name || "Not specified",
        ])
      ),
    [backendServices]
  );

  const bookings = useMemo(
    () =>
      appointments
        .map((item) => ({
          reference: String(
            item.booking_reference || item.reference || item.id || ""
          ),

          patient:
            item.patient_name ||
            item.patient?.fullName ||
            item.patient?.name ||
            "Unnamed Patient",

          email:
            item.patient_email ||
            item.patient?.email ||
            "",

          service:
            item.service?.name ||
            serviceMap.get(String(item.service_id)) ||
            "Not specified",

          provider:
            item.provider?.name ||
            providerMap.get(String(item.provider_id)) ||
            "Not specified",

          date: dateKey(
            item.appointment_date || item.date
          ),

          time:
            item.start_time ||
            item.time ||
            "",

          status: String(
            item.status || "pending"
          ).toLowerCase(),
        }))
        .filter((item) => item.reference)
        .sort((a, b) => {
          const aDate = appointments.find(
            (item) =>
              String(
                item.booking_reference ||
                item.reference ||
                item.id
              ) === a.reference
          )?.created_at;

          const bDate = appointments.find(
            (item) =>
              String(
                item.booking_reference ||
                item.reference ||
                item.id
              ) === b.reference
          )?.created_at;

          return (
            new Date(bDate || 0) -
            new Date(aDate || 0)
          );
        }),
    [appointments, providerMap, serviceMap]
  );

  const serviceOptions = useMemo(
    () =>
      [...new Set(bookings.map((item) => item.service))].sort(),
    [bookings]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const today = localDateKey();

    const sixDaysAgo = new Date();
    sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);

    const firstDay = localDateKey(sixDaysAgo);

    return bookings.filter((item) => {
      if (
        query &&
        ![
          item.reference,
          item.patient,
          item.email,
          item.provider,
          item.service,
        ].some((value) =>
          String(value).toLowerCase().includes(query)
        )
      ) {
        return false;
      }

      if (status !== "all" && item.status !== status) {
        return false;
      }

      if (service !== "all" && item.service !== service) {
        return false;
      }

      if (dateRange === "today" && item.date !== today) {
        return false;
      }

      if (
        dateRange === "upcoming" &&
        !(item.date >= today)
      ) {
        return false;
      }

      if (
        dateRange === "past" &&
        !(item.date && item.date < today)
      ) {
        return false;
      }

      if (
        dateRange === "last-7-days" &&
        !(item.date >= firstDay && item.date <= today)
      ) {
        return false;
      }

      return true;
    });
  }, [bookings, search, status, service, dateRange]);

  function exportCSV() {
    if (!filtered.length) return;

    const rows = [
      [
        "Booking reference",
        "Patient name",
        "Email",
        "Service",
        "Provider",
        "Date",
        "Time",
        "Status",
      ],
      ...filtered.map((item) => [
        item.reference,
        item.patient,
        item.email,
        item.service,
        item.provider,
        item.date,
        item.time,
        statusLabel(item.status),
      ]),
    ];

    const csv = rows
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "pinnor-bookings.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  const ready = !appointmentsLoading;

  return (
    <div className="w-full">
      <h1 className="text-[34px] font-bold tracking-[-0.5px] text-[#111]">
        Bookings
      </h1>

      <p className="mt-1 text-[17px] text-[#555]">
        View and manage all appointment bookings
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(160px,1fr)_minmax(160px,1fr)_minmax(200px,1.2fr)_auto]">
        <div className="relative">
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={`${INPUT} appearance-none pr-10`}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
        </div>

        <div className="relative">
          <select
            aria-label="Filter by service"
            value={service}
            onChange={(event) => setService(event.target.value)}
            className={`${INPUT} appearance-none pr-10`}
          >
            <option value="all">All Services</option>
            {serviceOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
        </div>

        <div className="relative">
          <select
            aria-label="Filter by date"
            value={dateRange}
            onChange={(event) => setDateRange(event.target.value)}
            className={`${INPUT} appearance-none pr-10`}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="last-7-days">Last 7 Days</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
        </div>

        <button
          type="button"
          onClick={exportCSV}
          disabled={!ready || !!appointmentsError || filtered.length === 0}
          className="flex h-[48px] items-center justify-center gap-2 rounded-lg bg-[#0cad4a] px-6 text-[14px] font-semibold text-white hover:bg-[#099743] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="size-4" />
          Export
        </button>
      </div>

      <div className="relative mt-4 max-w-[380px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-[17px] -translate-y-1/2 text-[#888]" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search patient or reference"
          className={`${INPUT} pl-10`}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-[#777]">
          {appointmentsLoading
            ? "Loading bookings..."
            : appointmentsError
              ? "Unable to load bookings"
              : `${filtered.length} booking${filtered.length === 1 ? "" : "s"} found`}
        </p>

        {!appointmentsLoading && (
          <button
            type="button"
            onClick={refresh}
            className="text-[12px] font-semibold text-[#0cad4a] hover:underline"
          >
            Refresh bookings
          </button>
        )}
      </div>

      {appointmentsError && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {appointmentsError}
        </div>
      )}

      <div className="mt-3 overflow-hidden rounded-[15px] border border-[#d5d5d5] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead className="bg-[#fafafa]">
              <tr className="border-b border-[#dadada] text-[13px] text-[#333]">
                <th className="px-4 py-4 font-semibold">Booking reference</th>
                <th className="px-4 py-4 font-semibold">Patient name</th>
                <th className="px-4 py-4 font-semibold">Service</th>
                <th className="px-4 py-4 font-semibold">Provider</th>
                <th className="px-4 py-4 font-semibold">Date &amp; Time</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-4 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointmentsLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-[#777]">
                    Loading appointments...
                  </td>
                </tr>
              ) : appointmentsError ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-[#c74646]">
                    Could not load appointments. Please refresh.
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-[#777]">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.reference}
                    className="border-b border-[#e0e0e0] last:border-b-0 hover:bg-[#fcfdfc]"
                  >
                    <td className="px-4 py-4 text-[12px] font-medium text-[#666]">
                      {item.reference}
                    </td>

                    <td className="px-4 py-4 text-[13px] font-medium text-[#333]">
                      {item.patient}
                      {item.email && (
                        <span className="mt-1 block text-[11px] font-normal text-[#888]">
                          {item.email}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-[13px] text-[#555]">
                      {item.service}
                    </td>

                    <td className="px-4 py-4 text-[13px] text-[#555]">
                      {item.provider}
                    </td>

                    <td className="px-4 py-4 text-[12px] text-[#555]">
                      <span className="block">{dateLabel(item.date)}</span>
                      <span className="mt-1 block">{timeLabel(item.time)}</span>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="px-4 py-4 text-center">
                      <Link
                        href={`/admin/bookings/${encodeURIComponent(item.reference)}`}
                        aria-label={`View booking details for ${item.reference}`}
                        title="View booking details"
                        className="inline-flex size-9 items-center justify-center rounded-lg text-[#666] hover:bg-[#e7f7ed] hover:text-[#0cad4a]"
                      >
                        <MoreHorizontal className="size-5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
