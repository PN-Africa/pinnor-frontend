"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

const TABS = ["Upcoming", "Past", "Cancelled"];

function formatDate(dateString) {
  if (!dateString) return "—";

  const date = new Date(`${dateString}T12:00:00`);

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function MyAppointments() {
  const { booking, updateBooking, ready } = useBooking();

  const [activeTab, setActiveTab] = useState("Upcoming");

  if (!ready) {
    return (
      <div className="site-frame min-h-[500px] py-12">
        <p className="text-[#707070]">
          Loading appointments...
        </p>
      </div>
    );
  }

  const provider = booking.provider;
  const service = booking.service;

  const hasAppointment =
    Boolean(provider) &&
    Boolean(booking.date) &&
    Boolean(booking.time);

  const isCancelled = booking.status === "cancelled";

  const showAppointment =
    hasAppointment &&
    ((activeTab === "Upcoming" && !isCancelled) ||
      (activeTab === "Cancelled" && isCancelled));

  function handleCancel() {
    updateBooking({
      status: "cancelled",
    });

    setActiveTab("Cancelled");
  }

  return (
    <div className="site-frame pb-12 pt-8 sm:pb-16">
      {/* Page title */}
      <h1 className="text-[32px] font-bold text-black sm:text-[36px]">
        My Appointments
      </h1>

      {/* Appointment container */}
      <section className="mt-7 overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-[#bdbdbd] px-5 sm:px-8">
          {TABS.map((tab) => {
            const active = activeTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative min-w-[120px] px-2 py-4 text-left text-[15px] transition sm:min-w-[150px] ${
                  active
                    ? "font-semibold text-black"
                    : "text-[#777]"
                }`}
              >
                {tab}

                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-black" />
                )}
              </button>
            );
          })}
        </div>

        {/* Appointment */}
        {showAppointment ? (
          <div className="p-5 sm:p-7">
            {/* Provider */}
            <div className="flex flex-col gap-4 border-b border-[#d2d2d2] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                  <UserRound className="size-8" />
                </div>

                <div>
                  <h2 className="text-[20px] font-bold text-black">
                    {provider?.name || "—"}
                  </h2>

                  <p className="mt-1 text-[15px] text-[#6f6f6f]">
                    {provider?.specialty || "—"}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex w-fit items-center justify-center rounded-full px-6 py-2 text-[15px] font-medium text-white ${
                  isCancelled
                    ? "bg-[#e63946]"
                    : "bg-[#0cad4a]"
                }`}
              >
                {isCancelled ? "Cancelled" : "Confirmed"}
              </span>
            </div>

            {/* Details */}
            <div className="space-y-4 py-6">
              <div className="flex items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                  <Stethoscope className="size-5" />
                </div>

                <div>
                  <p className="font-medium text-black">
                    {service?.name || "General Consultation"}
                  </p>

                  <p className="mt-0.5 text-[14px] text-[#707070]">
                    Routine check-ups and general health consultation
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                  <CalendarDays className="size-5" />
                </div>

                <p className="font-medium text-black">
                  {formatDate(booking.date)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                  <Clock3 className="size-5" />
                </div>

                <p className="font-medium text-black">
                  {booking.time || "—"}
                </p>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                  <MapPin className="size-5" />
                </div>

                <div>
                  <p className="font-medium text-black">
                    {provider?.facility || "—"}
                  </p>

                  <p className="mt-0.5 text-[14px] text-[#707070]">
                    {provider?.address ||
                      provider?.location ||
                      "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-4 border-t border-[#d2d2d2] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/"
                className="inline-flex min-h-[58px] w-full items-center justify-center gap-4 rounded-[18px] bg-[#0cad4a] px-8 text-[17px] font-semibold text-white transition hover:bg-[#099a42] sm:w-[290px]"
              >
                Back to home page
                <ArrowRight className="size-5" />
              </Link>

              {!isCancelled && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex min-h-[58px] w-full items-center justify-center gap-4 rounded-[18px] bg-[#f9dcdc] px-8 text-[17px] font-semibold text-[#ef1c24] transition hover:bg-[#f5cccc] sm:w-[290px]"
                >
                  Cancel
                  <X className="size-5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Empty state */
          <div className="flex min-h-[330px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
              <CalendarDays className="size-8" />
            </div>

            <h2 className="mt-5 text-[21px] font-bold text-black">
              {activeTab === "Upcoming" &&
                "No upcoming appointments"}

              {activeTab === "Past" &&
                "No past appointments"}

              {activeTab === "Cancelled" &&
                "No cancelled appointments"}
            </h2>

            {activeTab === "Upcoming" && (
              <>
                <p className="mt-2 max-w-[430px] text-[#707070]">
                  You don&apos;t have any upcoming appointments yet.
                </p>

                <Link
                  href="/find-care"
                  className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-3 rounded-[16px] bg-[#0cad4a] px-8 font-semibold text-white hover:bg-[#099a42]"
                >
                  Find Care
                  <ArrowRight className="size-5" />
                </Link>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
