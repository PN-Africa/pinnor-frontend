
"use client";

import Link from "next/link";
import { useState } from "react";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Stethoscope,
  Ticket,
  UserRound,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

// ============================================================
// HELPERS
// ============================================================

function formatDate(value) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(
      String(value || "")
    )
  ) {
    return "—";
  }

  const date = new Date(`${value}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function cleanString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

// ============================================================
// DETAIL ROW
// ============================================================

function DetailRow({
  icon: Icon,
  label,
  title,
  subtitle,
  children,
}) {
  return (
    <div className="grid gap-3 border-b border-[#d3d3d3] px-3 py-3 last:border-b-0 sm:grid-cols-[185px_1fr] sm:items-center">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
          <Icon
            className="size-5"
            aria-hidden="true"
          />
        </div>

        <span className="text-[14px] font-medium text-[#202020]">
          {label}
        </span>
      </div>

      <div className="min-w-0">
        {children || (
          <>
            <p className="break-words text-[14px] font-medium text-[#202020]">
              {title || "—"}
            </p>

            {subtitle && (
              <p className="mt-0.5 text-[13px] leading-5 text-[#707070]">
                {subtitle}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================
// BOOKING CONFIRMATION
// ============================================================

export default function BookingConfirmation() {
  const { booking, ready } = useBooking();

  const [copied, setCopied] =
    useState(false);

  const [copyError, setCopyError] =
    useState(false);

  // ==========================================================
  // BOOKING MODE AND APPOINTMENT NAVIGATION
  // ==========================================================

  // PatientInformationForm saves bookingMode as:
  //
  // "guest"   - patient booked without an account
  // "account" - patient booked as a registered user
  //
  // Guest users must not be directed to the
  // authenticated My Appointments page.

  const bookingMode = cleanString(
    booking?.bookingMode
  ).toLowerCase();

  const isGuestBooking =
    bookingMode === "guest";

  const appointmentHref = isGuestBooking
    ? "/bookings/guest-lookup"
    : "/bookings";

  // ==========================================================
  // BACKEND-CONFIRMED DATA
  // ==========================================================

  // These values must originate from the
  // successful backend booking flow.
  //
  // confirmBooking(reference, receipt) must
  // store backendConfirmed and backendReference
  // only after Kelvin's backend succeeds.

  const provider = booking?.provider || null;
  const patient = booking?.patient || null;
  const service = booking?.service || null;

  const reference = cleanString(
    booking?.backendReference
  );

  const hasBackendReference =
    Boolean(reference);

  const isConfirmed =
    ready &&
    booking?.backendConfirmed === true &&
    booking?.status === "confirmed" &&
    hasBackendReference &&
    Boolean(booking?.slotId) &&
    Boolean(provider?.id) &&
    Boolean(service?.id) &&
    Boolean(patient?.fullName) &&
    Boolean(booking?.date) &&
    Boolean(booking?.time);

  // ==========================================================
  // PROVIDER DETAILS
  // ==========================================================

  // Use provider information previously loaded
  // from Kelvin's API and saved in BookingContext.
  //
  // Do not call getProviderById() or use mock-data.

  const providerName =
    cleanString(provider?.name);

  const providerSpecialty =
    cleanString(provider?.specialty);

  const facilityName =
    cleanString(provider?.facilityName) ||
    cleanString(provider?.facility?.name) ||
    cleanString(provider?.facility);

  // ==========================================================
  // EMAIL STATUS
  // ==========================================================

  // Email notifications should only be claimed
  // when an actual backend result confirms them.

  const emailStatus =
    booking?.emailStatus || null;

  const emailAddress =
    cleanString(patient?.email);

  const emailMessage =
    emailStatus === "accepted"
      ? `Your confirmation email has been queued for delivery${emailAddress ? ` to ${emailAddress}` : ""}.`
      : emailStatus === "failed"
        ? "Your appointment is confirmed."
        : "Your appointment is confirmed.";

  // ==========================================================
  // COPY REFERENCE
  // ==========================================================

  async function handleCopyReference() {
    if (!reference) return;

    setCopyError(false);

    try {
      await navigator.clipboard.writeText(
        reference
      );

      setCopied(true);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (!ready) {
    return (
      <div className="site-frame flex min-h-[500px] items-center justify-center">
        <p className="text-[#707070]">
          Loading appointment details...
        </p>
      </div>
    );
  }

  // ==========================================================
  // NO VERIFIED BACKEND BOOKING
  // ==========================================================

  if (!isConfirmed) {
    return (
      <div className="site-frame flex min-h-[65vh] items-center justify-center py-12">
        <section className="w-full max-w-[600px] rounded-[18px] border border-[#d8e4dc] bg-white p-8 text-center">
          <AlertCircle className="mx-auto size-14 text-[#d18b22]" />

          <h1 className="mt-5 text-[26px] font-bold text-black">
            No confirmed booking found
          </h1>

          <p className="mt-3 text-[15px] leading-6 text-[#707070]">
            A confirmed appointment from the booking
            service is required before we can display
            your booking confirmation.
          </p>

          <p className="mt-3 text-[13px] leading-5 text-[#777]">
            If you already submitted a booking,
            please check its status before
            submitting again.
          </p>

          <Link
            href={appointmentHref}
            className="mt-6 inline-flex min-h-[50px] items-center justify-center rounded-[12px] bg-[#0cad4a] px-7 font-semibold text-white"
          >
            View Appointments
          </Link>
        </section>
      </div>
    );
  }

  // ==========================================================
  // CONFIRMED APPOINTMENT PAGE
  // ==========================================================

  return (
    <div className="site-frame pb-12 pt-7 sm:pb-16 sm:pt-9">

      {/* ==============================================
          SUCCESS HEADER
      ============================================== */}

      <section className="rounded-[18px] border border-[#cbd5cf] bg-[#f2f8f4] px-5 py-7 shadow-sm sm:px-7">
        <div className="flex items-start gap-4">

          <div className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a] sm:flex">
            <CheckCircle2 className="size-7" />
          </div>

          <div>
            <h1 className="max-w-[700px] text-[27px] font-bold leading-tight text-black sm:text-[32px]">
              Your appointment has been
              successfully booked!
            </h1>

            <p className="mt-3 max-w-[720px] text-[15px] leading-6 text-[#666] sm:text-[17px]">
              Thank you for choosing Pinnor.
              Your appointment details are shown
              below. Please keep your booking
              reference safe.
            </p>

            {/* EMAIL STATUS */}
            <div className="mt-4 rounded-[10px] border border-[#b8dfc5] bg-white px-4 py-3">
              <p className="text-[14px] font-semibold text-[#07863a]">
                Booking confirmation email
              </p>

              <p
                role="status"
                className="mt-1 text-[13px] leading-6 text-[#555]"
              >
                {emailMessage}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==============================================
          APPOINTMENT DETAILS
      ============================================== */}

      <section className="mt-5 w-full max-w-[690px] overflow-hidden rounded-[18px] border border-[#aaa] bg-white p-3 sm:p-4">

        <div className="flex items-center gap-4 px-1 pb-3 pt-1">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
            <UserRound className="size-7" />
          </div>

          <div>
            <h2 className="text-[19px] font-bold text-black">
              Appointment Details
            </h2>

            <p className="mt-1 text-[14px] text-[#707070]">
              Here are the details of your booked
              appointment.
            </p>
          </div>
        </div>

        {/* PATIENT */}
        <DetailRow
          icon={UserRound}
          label="Patient"
          title={patient.fullName}
        />

        {/* SERVICE */}
        <DetailRow
          icon={Stethoscope}
          label="Service"
          title={service.name}
          subtitle={service.description}
        />

        {/* DATE AND TIME */}
        <DetailRow
          icon={CalendarDays}
          label="Date & Time"
        >
          <p className="text-[14px] font-medium text-[#202020]">
            {formatDate(booking.date)}
          </p>

          <div className="mt-1 flex items-center gap-1.5 text-[13px] text-[#707070]">
            <Clock3 className="size-3.5" />

            <span>
              {booking.time}
            </span>
          </div>
        </DetailRow>

        {/* ACTUAL BACKEND REFERENCE */}
        <DetailRow
          icon={Ticket}
          label="Reference"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="break-all text-[14px] font-semibold tracking-wide text-[#333]">
              {reference}
            </span>

            <button
              type="button"
              onClick={handleCopyReference}
              aria-label={
                copied
                  ? "Booking reference copied"
                  : "Copy booking reference"
              }
              title="Copy booking reference"
              className="inline-flex min-h-9 items-center gap-2 rounded-[8px] border border-[#b9dfc5] bg-[#effbf3] px-3 text-[13px] font-semibold text-[#0cad4a] transition hover:bg-[#dff6e8]"
            >
              {copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}

              {copied
                ? "Copied!"
                : "Copy"}
            </button>
          </div>

          {copyError && (
            <p
              role="alert"
              className="mt-2 text-[12px] text-red-600"
            >
              Unable to copy automatically.
              Please select the reference and
              copy it manually.
            </p>
          )}
        </DetailRow>

        {/* PROVIDER */}
        <DetailRow
          icon={UserRound}
          label="Provider"
          title={providerName}
          subtitle={providerSpecialty}
        />

        {/* REAL FACILITY DATA ONLY */}
        {facilityName && (
          <div className="border-t border-[#e2e2e2] px-3 py-3 text-[13px] text-[#666]">
            Facility:{" "}
            <span className="font-semibold text-[#333]">
              {facilityName}
            </span>
          </div>
        )}
      </section>

      {/* ==============================================
          BOOKING REFERENCE REMINDER
      ============================================== */}

      <div className="mt-4 flex max-w-[690px] items-start gap-3 rounded-[10px] border border-[#efd9a7] bg-[#fff9eb] px-4 py-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-[#bc861e]" />

        <p className="text-[13px] leading-5 text-[#725a2f]">
          <strong>Important:</strong>{" "}
          Keep your booking reference safe.
          You may need it when contacting
          Pinnor about your appointment.
        </p>
      </div>

      {/* ==============================================
          NAVIGATION
      ============================================== */}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        {/* Guest -> guest lookup
            Registered -> My Appointments */}
        <Link
          href={appointmentHref}
          className="inline-flex min-h-[58px] w-full items-center justify-center gap-3 rounded-[18px] border border-[#0cad4a] px-7 text-[15px] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3] sm:w-[270px]"
        >
          View Appointment

          <ArrowRight className="size-5" />
        </Link>

        <Link
          href="/"
          className="inline-flex min-h-[58px] w-full items-center justify-center gap-3 rounded-[18px] bg-[#0cad4a] px-7 text-[16px] font-semibold text-white transition hover:bg-[#099a42] sm:w-[285px]"
        >
          <ArrowLeft className="size-5" />

          Back to home page
        </Link>
      </div>
    </div>
  );
}
