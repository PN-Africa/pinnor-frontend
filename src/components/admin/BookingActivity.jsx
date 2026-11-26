"use client";

import {
  CalendarDays,
  Check,
  ClipboardCheck,
  Clock3,
  Stethoscope,
  UserRound,
} from "lucide-react";

// ============================================================
// FORMATTING HELPERS
// ============================================================

function formatTimestamp(value) {
  if (!value) return "Time not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Time not recorded";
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

function formatDate(value) {
  const date = String(value || "").slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "Date not recorded";
  }

  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00Z`));
}

function parseTime(value) {
  const match = String(value || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);

  if (minute > 59 || hour > 23) return null;

  if (match[3]) {
    if (hour < 1 || hour > 12) return null;

    hour =
      (hour % 12) +
      (match[3].toUpperCase() === "PM" ? 12 : 0);
  }

  return {
    hour,
    minute,
    normalized: `${String(hour).padStart(2, "0")}:${String(
      minute
    ).padStart(2, "0")}`,
    display: `${hour % 12 || 12}:${String(
      minute
    ).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`,
  };
}

function appointmentTimestamp(appointment) {
  const date = String(appointment.date || "").slice(0, 10);
  const time = parseTime(appointment.time);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !time) {
    return null;
  }

  // Nigeria operates on UTC+1.
  const timestamp = Date.parse(
    `${date}T${time.normalized}:00+01:00`
  );

  return Number.isFinite(timestamp) ? timestamp : null;
}

// ============================================================
// STATUS BADGE
// ============================================================

function ActivityBadge({ status }) {
  const styles = {
    Completed:
      "bg-[#d8f8e5] text-[#168746] border-[#bbebcd]",

    Upcoming:
      "bg-[#e6f8ed] text-[#087a35] border-[#b8e6ca]",

    Scheduled:
      "bg-[#e6f8ed] text-[#087a35] border-[#b8e6ca]",

    Cancelled:
      "bg-[#fee3e3] text-[#ba4242] border-[#f5c4c4]",

    Pending:
      "bg-white text-[#64736a] border-[#d5e6da]",

    "Date passed":
      "bg-white text-[#68796e] border-[#d5e6da]",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border px-3 py-1 text-[12px] font-semibold ${
        styles[status] || styles.Pending
      }`}
    >
      {status}
    </span>
  );
}

// ============================================================
// BOOKING ACTIVITY COMPONENT
// ============================================================

export default function BookingActivity({ appointment }) {
  if (!appointment) return null;

  const provider = appointment.provider || {};
  const service = appointment.service || {};

  const status = String(
    appointment.status || "pending"
  ).toLowerCase();

  const createdAt =
    appointment.createdAt ||
    appointment.bookedAt ||
    appointment.created_at ||
    null;

  const confirmedAt =
    appointment.confirmedAt ||
    appointment.confirmed_at ||
    null;

  const confirmed =
    status === "confirmed" ||
    status === "completed";

  const scheduledAt = appointmentTimestamp(appointment);

  let scheduleStatus = "Scheduled";

  if (status === "cancelled") {
    scheduleStatus = "Cancelled";
  } else if (status === "completed") {
    scheduleStatus = "Completed";
  } else if (scheduledAt !== null) {
    scheduleStatus =
      scheduledAt > Date.now()
        ? "Upcoming"
        : "Date passed";
  }

  const scheduledTime =
    parseTime(appointment.time)?.display ||
    appointment.time ||
    "Time not recorded";

  const scheduledLabel = `${formatDate(
    appointment.date
  )} | ${scheduledTime}`;

  const department =
    provider.specialty ||
    provider.speciality ||
    (typeof service.category === "string"
      ? service.category
      : "") ||
    "Not recorded";

  const specialist =
    provider.name || "Not recorded";

  const activities = [
    {
      id: "submitted",
      title: "Booking submitted",
      description:
        "Patient submitted appointment details",
      timestamp: formatTimestamp(createdAt),
      status: "Completed",
      icon: ClipboardCheck,
    },
    {
      id: "confirmed",
      title: "Appointment confirmed",
      description: confirmed
        ? "Appointment recorded as confirmed"
        : status === "cancelled"
          ? "Booking is currently cancelled"
          : "Confirmation has not been recorded",
      timestamp: confirmedAt
        ? formatTimestamp(confirmedAt)
        : "Confirmation time not recorded",
      status: confirmed
        ? "Completed"
        : status === "cancelled"
          ? "Cancelled"
          : "Pending",
      icon: Check,
    },
    {
      id: "scheduled",
      title: "Appointment scheduled",
      description: scheduledLabel,
      timestamp: "",
      status: scheduleStatus,
      icon: CalendarDays,
    },
  ];

  return (
    <section className="mt-5 w-full rounded-[18px] border border-[#ccebd7] bg-white p-5 sm:p-7">
      {/* TITLE */}
      <div className="flex items-center gap-3">
        <CalendarDays className="size-7 text-[#087a35]" />

        <h2 className="text-[22px] font-bold text-[#087a35]">
          Booking Activity
        </h2>
      </div>

      {/* TIMELINE */}
      <div className="relative mt-8 space-y-7">
        <div className="absolute bottom-10 left-[22px] top-6 w-[2px] bg-[#b9e7c9]" />

        {activities.map((activity) => {
          const Icon = activity.icon;
          const upcoming =
            activity.id === "scheduled" &&
            activity.status === "Upcoming";

          return (
            <div
              key={activity.id}
              className="relative flex items-start gap-4 sm:gap-6"
            >
              {/* TIMELINE ICON */}
              <div
                className={`relative z-10 flex size-[46px] shrink-0 items-center justify-center rounded-full text-white ${
                  upcoming
                    ? "bg-[#18a957]"
                    : "bg-[#0cad4a]"
                }`}
              >
                <Icon
                  className="size-5"
                  strokeWidth={2}
                />
              </div>

              {/* ACTIVITY DETAILS */}
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-[16px] font-bold text-[#087a35]">
                    {activity.title}
                  </h3>

                  <ActivityBadge status={activity.status} />
                </div>

                <p className="mt-1 text-[13px] text-[#596e61]">
                  {activity.description}
                </p>

                {activity.timestamp && (
                  <p className="mt-1 text-[12px] text-[#777]">
                    {activity.timestamp}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* APPOINTMENT STATUS SUMMARY */}
      <div className="mt-8 border-t border-[#d4ecdc] pt-6">
        <h3 className="text-[18px] font-bold text-[#087a35]">
          Appointment Status
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <CalendarDays className="size-5 text-[#087a35]" />

          <ActivityBadge status={scheduleStatus} />

          <span className="hidden text-[#bbb] sm:inline">
            |
          </span>

          <p className="break-all text-[13px] text-[#333]">
            Booking Reference:{" "}
            <span className="font-semibold">
              {appointment.reference}
            </span>
          </p>
        </div>
      </div>

      {/* SUMMARY DETAILS */}
      <div className="mt-5 grid gap-5 border-t border-[#d4ecdc] pt-6 md:grid-cols-3">
        <div className="flex items-start gap-3">
          <Stethoscope className="mt-0.5 size-6 shrink-0 text-[#087a35]" />

          <div>
            <h4 className="text-[14px] font-semibold text-[#087a35]">
              Department
            </h4>

            <p className="mt-1 text-[13px] text-[#555]">
              {department}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 md:border-l md:border-[#d4ecdc] md:pl-5">
          <UserRound className="mt-0.5 size-6 shrink-0 text-[#087a35]" />

          <div>
            <h4 className="text-[14px] font-semibold text-[#087a35]">
              Specialist
            </h4>

            <p className="mt-1 text-[13px] text-[#555]">
              {specialist}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 md:border-l md:border-[#d4ecdc] md:pl-5">
          <Clock3 className="mt-0.5 size-6 shrink-0 text-[#087a35]" />

          <div>
            <h4 className="text-[14px] font-semibold text-[#087a35]">
              Appointment Date &amp; Time
            </h4>

            <p className="mt-1 text-[13px] text-[#555]">
              {scheduledLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
