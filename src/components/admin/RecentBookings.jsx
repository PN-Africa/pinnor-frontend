
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useBooking } from "@/context/BookingContext";

function formatDate(dateString) {
  if (!dateString) return "—";

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ status }) {
  const normalizedStatus = String(
    status || "pending"
  ).toLowerCase();

  const styles = {
    confirmed: "bg-[#daf7e4] text-[#0ba84c]",
    approved: "bg-[#daf7e4] text-[#0ba84c]",
    completed: "bg-[#e6edff] text-[#4169bb]",
    cancelled: "bg-[#ffe8e8] text-[#cf4242]",
    pending: "bg-[#fff2df] text-[#c78725]",
  };

  const label =
    normalizedStatus.charAt(0).toUpperCase() +
    normalizedStatus.slice(1);

  return (
    <span
      className={`inline-flex min-w-[88px] items-center justify-center rounded-full px-3 py-1.5 text-[12px] font-medium ${
        styles[normalizedStatus] || styles.pending
      }`}
    >
      {label}
    </span>
  );
}

export default function RecentBookings() {
  const { appointments, ready } = useBooking();

  // Latest saved appointments first.
  // BookingContext appends new records to the end.
  const recentBookings = [...(appointments || [])]
    .reverse()
    .slice(0, 5);

  return (
    <section className="min-w-0 overflow-hidden rounded-[18px] border border-[#d2d2d2] bg-white">
      {/* HEADING */}
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-[22px] font-bold text-black">
          Recent Bookings
        </h2>

        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-3 text-[14px] text-[#666]"
        >
          View all
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto px-5 pb-5">
        <table className="w-full min-w-[680px] table-fixed border-collapse">
          <colgroup>
            <col className="w-[21%]" />
            <col className="w-[22%]" />
            <col className="w-[20%]" />
            <col className="w-[22%]" />
            <col className="w-[15%]" />
          </colgroup>

          <thead>
            <tr className="border-b border-[#c8c8c8]">
              <th className="py-3 pr-2 text-left text-[13px] font-bold text-[#333]">
                Patient Name
              </th>

              <th className="px-2 py-3 text-left text-[13px] font-bold text-[#333]">
                Service
              </th>

              <th className="px-2 py-3 text-left text-[13px] font-bold text-[#333]">
                Provider
              </th>

              <th className="px-2 py-3 text-left text-[13px] font-bold text-[#333]">
                Dates &amp; Time
              </th>

              <th className="py-3 pl-2 text-left text-[13px] font-bold text-[#333]">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {!ready ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-10 text-center text-[14px] text-[#777]"
                >
                  Loading appointments...
                </td>
              </tr>
            ) : recentBookings.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-10 text-center text-[14px] text-[#777]"
                >
                  No appointments have been booked yet.
                </td>
              </tr>
            ) : (
              recentBookings.map((appointment) => (
                <tr
                  key={appointment.reference}
                  className="border-b border-[#d5d5d5] last:border-b-0"
                >
                  <td className="py-4 pr-2 align-top text-[13px] leading-5 text-[#666]">
                    {appointment.patient?.fullName || "—"}
                  </td>

                  <td className="px-2 py-4 align-top text-[13px] leading-5 text-[#666]">
                    {appointment.service?.name || "—"}
                  </td>

                  <td className="px-2 py-4 align-top text-[13px] leading-5 text-[#666]">
                    {appointment.provider?.name || "—"}
                  </td>

                  <td className="px-2 py-4 align-top text-[13px] leading-5 text-[#666]">
                    <span className="block">
                      {formatDate(appointment.date)}
                    </span>

                    <span className="block">
                      {appointment.time || "—"}
                    </span>
                  </td>

                  <td className="py-4 pl-2 align-top">
                    <StatusBadge status={appointment.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
