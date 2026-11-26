
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { submitConfirmedBooking } from "@/lib/submit-confirmed-booking";
import { useBooking } from "@/context/BookingContext";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardPenLine,
  Clock3,
  Mail,
  PhoneCall,
  Stethoscope,
  UserRound,
  UserRoundCheck,
  Pencil,
  HousePlus,
} from "lucide-react";

// ============================================================
// HELPERS
// ============================================================

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatDate(dateString) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(
      String(dateString || "")
    )
  ) {
    return "";
  }

  const date = new Date(
    `${dateString}T12:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatBirthDate(dateString) {
  if (!dateString) return "";

  const date = new Date(
    `${dateString}T12:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function isNonEmpty(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

// ============================================================
// ICON CIRCLE
// ============================================================

function IconCircle({
  icon: Icon,
  size = "normal",
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border border-[#cae8d6] bg-[#dcf8e7] text-[#0cad4a] shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)] ${
        size === "large"
          ? "size-[44px]"
          : "size-[38px]"
      }`}
    >
      <Icon
        className={
          size === "large"
            ? "size-[23px]"
            : "size-[21px]"
        }
        strokeWidth={1.9}
        aria-hidden="true"
      />
    </div>
  );
}

// ============================================================
// APPOINTMENT DETAILS ROW
// ============================================================

function AppointmentRow({
  icon,
  label,
  children,
  last = false,
}) {
  return (
    <div
      className={`grid grid-cols-[minmax(125px,0.95fr)_minmax(0,1fr)] items-center gap-3 px-2 py-3 sm:grid-cols-[minmax(145px,1fr)_minmax(0,1fr)] ${
        !last
          ? "border-b border-[#c6c6c6]"
          : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <IconCircle icon={icon} />

        <span className="text-[13px] font-medium text-[#202020] sm:text-[14px]">
          {label}
        </span>
      </div>

      <div className="min-w-0 text-[13px] text-[#202020] sm:text-[14px]">
        {children}
      </div>
    </div>
  );
}

// ============================================================
// PATIENT INFORMATION ROW
// ============================================================

function PatientRow({
  icon,
  label,
  value,
  last = false,
}) {
  return (
    <div
      className={`grid grid-cols-[minmax(135px,1fr)_minmax(0,0.85fr)] items-center gap-3 px-2 py-2.5 sm:grid-cols-[minmax(155px,1.05fr)_minmax(0,0.85fr)] ${
        !last
          ? "border-b border-[#c6c6c6]"
          : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <IconCircle icon={icon} />

        <span className="text-[13px] text-[#555] sm:text-[14px]">
          {label}
        </span>
      </div>

      <span className="min-w-0 break-words text-[13px] font-medium text-[#202020] sm:text-[14px]">
        {value || "—"}
      </span>
    </div>
  );
}

// ============================================================
// REVIEW SELECTION
// ============================================================

export default function ReviewSelection() {
  const router = useRouter();

  const {
    booking,
    ready,
    confirmBooking,
  } = useBooking();

  const [confirming, setConfirming] =
    useState(false);

  const [bookingError, setBookingError] =
    useState("");

  const submittingRef = useRef(false);

  // ==========================================================
  // BOOKING DATA
  // ==========================================================

  const provider = booking?.provider;
  const patient = booking?.patient;
  const service = booking?.service;

  // Use real backend UUIDs.
  const providerId = String(
    provider?.backendProviderId ||
    provider?.id ||
    ""
  );

  const serviceId = String(
    service?.id || ""
  );

  const slotId = String(
    booking?.slotId || ""
  );

  // ==========================================================
  // VALIDATION
  // ==========================================================

  const hasRealProvider =
    UUID.test(providerId);

  const hasRealService =
    UUID.test(serviceId);

  const hasRealSlot =
    UUID.test(slotId);

  const hasPatientDetails =
    isNonEmpty(patient?.fullName) &&
    isNonEmpty(patient?.phone) &&
    isNonEmpty(patient?.email) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      patient?.email?.trim() || ""
    );

  const hasAppointmentDetails =
    hasRealProvider &&
    hasRealService &&
    hasRealSlot &&
    isNonEmpty(provider?.name) &&
    isNonEmpty(service?.name) &&
    isNonEmpty(booking?.date) &&
    isNonEmpty(booking?.time);

  const hasCompleteBooking =
    hasAppointmentDetails &&
    hasPatientDetails;

  // ==========================================================
  // PATIENT ROWS
  // ==========================================================

  const patientRows = [
    {
      label: "Full Name",
      icon: UserRound,
      value: patient?.fullName,
    },
    {
      label: "Phone Number",
      icon: PhoneCall,
      value: patient?.phone,
    },
    {
      label: "Email Address",
      icon: Mail,
      value: patient?.email,
    },
    ...(isNonEmpty(patient?.dateOfBirth)
      ? [
          {
            label: "Date of Birth",
            icon: CalendarDays,
            value: formatBirthDate(
              patient.dateOfBirth
            ),
          },
        ]
      : []),
    ...(isNonEmpty(patient?.gender)
      ? [
          {
            label: "Gender",
            icon: UserRound,
            value: patient.gender,
          },
        ]
      : []),
    ...(isNonEmpty(patient?.reasonForVisit)
      ? [
          {
            label: "Reason for Visit",
            icon: HousePlus,
            value: patient.reasonForVisit,
          },
        ]
      : []),
  ];

  // ==========================================================
  // CONFIRM REAL BACKEND BOOKING
  // ==========================================================

  async function handleConfirmBooking() {
    if (
      booking?.backendConfirmed &&
      booking?.status === "confirmed"
    ) {
      router.push("/bookings/confirm");
      return;
    }

    if (
      !ready ||
      !hasCompleteBooking ||
      submittingRef.current
    ) {
      return;
    }

    submittingRef.current = true;
    setConfirming(true);
    setBookingError("");

    try {
      // Existing submission helper sends
      // the real slotId and patient details
      // to our Next.js backend proxy.
      const result =
        await submitConfirmedBooking(booking);

      const reference = result?.reference;
      const receipt = result?.receipt;

      if (
        !isNonEmpty(reference)
      ) {
        throw new Error(
          "The booking response did not include a valid booking reference. Please check your booking status before trying again."
        );
      }

      // Only mark the booking as confirmed
      // after the backend helper succeeds.
      confirmBooking(reference, receipt);

      router.push("/bookings/confirm");
    } catch (error) {
      setBookingError(
        error?.message ||
        "Unable to confirm your appointment. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setConfirming(false);
    }
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (!ready) {
    return (
      <div className="site-frame flex min-h-[450px] items-center justify-center">
        <p className="text-[#777]">
          Loading booking details...
        </p>
      </div>
    );
  }

  // ==========================================================
  // USER INTERFACE
  // ==========================================================

  return (
    <div className="site-frame pb-8 pt-7 sm:pb-9 sm:pt-10">

      {/* PAGE HEADING */}
      <header className="mb-4">
        <h1 className="text-[23px] font-bold leading-tight tracking-tight text-[#111] sm:text-[26px]">
          Review your booking &amp; selection
        </h1>

        <p className="mt-1 text-[14px] text-[#777] sm:text-[15px]">
          Please review your appointment details
          before confirming
        </p>
      </header>

      {/* MAIN FIGMA CARDS */}
      <div className="grid items-start gap-4 lg:grid-cols-2">

        {/* LEFT: APPOINTMENT DETAILS */}
        <section className="overflow-hidden rounded-[17px] border border-[#b7b7b7] bg-white px-2 pb-1 pt-3">
          <div className="px-1 pb-2">
            <h2 className="text-[16px] font-bold text-[#181818]">
              Appointment Details
            </h2>

            <p className="mt-0.5 text-[14px] text-[#707070]">
              Here is summary of your selected appointment
            </p>
          </div>

          <div className="mt-1">

            {/* PROVIDER */}
            <AppointmentRow
              icon={UserRoundCheck}
              label="Provider"
            >
              <p className="font-bold leading-5">
                {provider?.name ||
                  "Provider not selected"}
              </p>

              {provider?.specialty && (
                <p className="mt-0.5 text-[12px] leading-4 text-[#777]">
                  {provider.specialty}
                </p>
              )}
            </AppointmentRow>

            {/* SERVICE */}
            <AppointmentRow
              icon={Stethoscope}
              label="Service"
            >
              <p className="font-medium leading-5">
                {service?.name ||
                  "Service not selected"}
              </p>

              {service?.description && (
                <p className="mt-0.5 text-[12px] leading-4 text-[#777]">
                  {service.description}
                </p>
              )}
            </AppointmentRow>

            {/* DATE AND TIME */}
            <AppointmentRow
              icon={CalendarDays}
              label="Date & Time"
              last
            >
              <p className="font-medium leading-5">
                {booking?.date
                  ? formatDate(booking.date)
                  : "Date not selected"}
              </p>

              {booking?.time && (
                <div className="mt-0.5 flex items-center gap-1 text-[12px] text-[#777]">
                  <Clock3
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{booking.time}</span>
                </div>
              )}
            </AppointmentRow>
          </div>
        </section>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-3">

          {/* PATIENT INFORMATION */}
          <section className="overflow-hidden rounded-[17px] border border-[#b7b7b7] bg-white px-2 pb-2 pt-3">
            <div className="mb-1 flex items-center gap-3 px-1 pb-2">
              <IconCircle
                icon={UserRoundCheck}
                size="large"
              />

              <div>
                <h2 className="text-[16px] font-bold text-[#181818]">
                  Patient Information
                </h2>

                <p className="mt-0.5 text-[13px] text-[#707070]">
                  Please make sure your details are correct.
                </p>
              </div>
            </div>

            <div>
              {patientRows.map((row, index) => (
                <PatientRow
                  key={row.label}
                  icon={row.icon}
                  label={row.label}
                  value={row.value}
                  last={
                    index === patientRows.length - 1
                  }
                />
              ))}
            </div>
          </section>

          {/* VALIDATION NOTICE */}
          <section
            className={`flex items-start gap-3 rounded-[14px] border px-4 py-4 ${
              hasCompleteBooking
                ? "border-[#b9e7c9] bg-[#d8f6e5]"
                : "border-[#e7cfa5] bg-[#fff5e6]"
            }`}
          >
            <div
              className={`mt-0.5 flex size-[20px] shrink-0 items-center justify-center rounded-full ${
                hasCompleteBooking
                  ? "bg-[#0cad4a]"
                  : "bg-[#b78332]"
              }`}
            >
              <Check
                className="size-[13px] text-white"
                strokeWidth={3}
                aria-hidden="true"
              />
            </div>

            <div>
              <h3
                className={`text-[14px] font-semibold ${
                  hasCompleteBooking
                    ? "text-[#0cad4a]"
                    : "text-[#946323]"
                }`}
              >
                {hasCompleteBooking
                  ? "All details are correct"
                  : "Some details are missing"}
              </h3>

              <p className="mt-1 text-[12px] leading-5 text-[#707070]">
                {hasCompleteBooking
                  ? "Your booking details are ready for confirmation."
                  : "Please complete your appointment and patient details before continuing."}
              </p>
            </div>
          </section>

          {/* EDIT DETAILS */}
          <section className="flex items-start gap-3 rounded-[14px] bg-[#d8f6e5] px-4 py-4">
            <ClipboardPenLine
              className="mt-0.5 size-[21px] shrink-0 text-[#0cad4a]"
              strokeWidth={1.8}
              aria-hidden="true"
            />

            <div className="min-w-0">
              <h3 className="text-[14px] font-bold text-[#252525]">
                Need to make changes?
              </h3>

              <p className="mt-1 text-[12px] text-[#777]">
                Go back to edit your details.
              </p>

              <div className="mt-3 flex flex-col items-start gap-3">

                <Link
                  href="/bookings/patient-information?returnTo=review-selection"
                  className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0cad4a] transition hover:underline"
                >
                  Edit Personal Details

                  <Pencil
                    className="size-[15px]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </Link>

                {hasRealProvider && (
                  <Link
                    href={`/bookings/${encodeURIComponent(providerId)}/select-date-time?returnTo=review-selection`}
                    className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0cad4a] transition hover:underline"
                  >
                    Edit Date &amp; Time

                    <CalendarDays
                      className="size-[15px]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* MISSING LIVE SLOT */}
      {!hasRealSlot && (
        <p
          role="alert"
          className="mt-5 rounded-[10px] border border-[#e7cfa5] bg-[#fff5e6] px-4 py-3 text-[14px] text-[#946323]"
        >
          Please return to appointment availability
          and select a published date and time.
          A real booking slot is required.
        </p>
      )}

      {/* BACKEND ERROR */}
      {bookingError && (
        <p
          role="alert"
          className="mt-5 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700"
        >
          {bookingError}
        </p>
      )}

      {/* BOTTOM NAVIGATION */}
      <div className="mt-9 flex flex-col gap-4 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">

        <Link
          href="/bookings/patient-information"
          className="inline-flex min-h-[55px] w-full items-center justify-center gap-3 rounded-[17px] border border-[#0cad4a] bg-white px-7 text-[15px] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3] sm:w-[255px]"
        >
          <ArrowLeft
            className="size-[17px]"
            aria-hidden="true"
          />
          Back
        </Link>

        <button
          type="button"
          onClick={handleConfirmBooking}
          disabled={
            !hasCompleteBooking ||
            confirming
          }
          className="inline-flex min-h-[55px] w-full items-center justify-center gap-3 rounded-[17px] bg-[#0cad4a] px-7 text-[17px] font-semibold text-white transition hover:bg-[#099b42] disabled:cursor-not-allowed disabled:opacity-50 sm:w-[265px]"
        >
          {confirming
            ? "Confirming..."
            : "Confirm"}

          <ArrowRight
            className="size-[18px]"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
