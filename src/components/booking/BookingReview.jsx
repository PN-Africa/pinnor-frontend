
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

import {
  getProviderById,
  getFacilityById,
} from "@/lib/mock-data";

// ============================================================
// DATE HELPERS
// ============================================================

function formatDate(dateString) {
  if (!dateString) return "—";

  const date = new Date(`${dateString}T12:00:00`);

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

function formatBirthDate(dateString) {
  if (!dateString) return "—";

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

// ============================================================
// BOOKING REFERENCE GENERATOR
// ============================================================

// Temporary frontend-only reference.
// The backend will eventually generate
// authoritative booking references.

function generateBookingReference() {
  const uniqueId =
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
          .replace(/-/g, "")
          .slice(0, 12)
          .toUpperCase()
      : `${Date.now().toString(36)}${Math.random()
          .toString(36)
          .slice(2, 8)}`.toUpperCase();

  return `PIN-${uniqueId}`;
}

// ============================================================
// EDIT BUTTON
// ============================================================

function EditPencil({
  href,
  label,
  onClick,
}) {
  const classes =
    "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[#b9dfc5] bg-white text-[#0cad4a] transition hover:bg-[#d9f7e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0cad4a]";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Edit ${label}`}
        title={`Edit ${label}`}
        className={classes}
      >
        <Pencil className="size-4" />
      </button>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`Edit ${label}`}
      title={`Edit ${label}`}
      className={classes}
    >
      <Pencil className="size-4" />
    </Link>
  );
}

// ============================================================
// APPOINTMENT ROW
// ============================================================

function AppointmentRow({
  icon: Icon,
  label,
  title,
  subtitle,
  editHref,
  editLabel,
  onEdit,
  children,
}) {
  return (
    <div className="grid gap-4 border-b border-[#d1d1d1] px-4 py-4 last:border-b-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center xl:grid-cols-[225px_minmax(0,1fr)]">
      <div className="flex items-center gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
          <Icon className="size-5" />
        </div>

        <span className="font-medium text-[#202020]">
          {label}
        </span>
      </div>

      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="min-w-0">
          {children || (
            <>
              <p className="break-words font-medium text-[#171717]">
                {title || "—"}
              </p>

              {subtitle && (
                <p className="mt-0.5 text-[14px] leading-5 text-[#6d6d6d]">
                  {subtitle}
                </p>
              )}
            </>
          )}
        </div>

        {(editHref || onEdit) && (
          <EditPencil
            href={editHref}
            onClick={onEdit}
            label={editLabel || label}
          />
        )}
      </div>
    </div>
  );
}

// ============================================================
// PATIENT INFORMATION ROW
// ============================================================

function PatientRow({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="grid gap-3 border-b border-[#d1d1d1] px-4 py-4 last:border-b-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center xl:grid-cols-[225px_minmax(0,1fr)]">
      <div className="flex items-center gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
          <Icon className="size-5" />
        </div>

        <span className="text-[#626262]">
          {label}
        </span>
      </div>

      <p className="min-w-0 break-words font-medium text-[#202020]">
        {value || "—"}
      </p>
    </div>
  );
}

// ============================================================
// BOOKING REVIEW
// ============================================================

export default function BookingReview() {
  const router = useRouter();

  const {
    booking,
    ready,
    updateBooking,
    confirmBooking,
  } = useBooking();

  const [editingService, setEditingService] =
    useState(false);

  const [confirming, setConfirming] =
    useState(false);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (!ready) {
    return (
      <div className="site-frame min-h-[500px] py-12">
        <p className="text-[#707070]">
          Loading booking details...
        </p>
      </div>
    );
  }

  // ==========================================================
  // BOOKING DETAILS
  // ==========================================================

  const provider = booking?.provider;
  const patient = booking?.patient;
  const service = booking?.service;

  const providerRecord = provider?.id
    ? getProviderById(provider.id)
    : null;

  const availableServices =
    providerRecord?.services || [];

  const facility = providerRecord?.facilityId
    ? getFacilityById(
        providerRecord.facilityId
      )
    : null;

  const facilityName =
    facility?.name ||
    provider?.facility ||
    "—";

  const facilityId =
    providerRecord?.facilityId || "";

  const departmentId =
    providerRecord?.departmentId || "";

  // ==========================================================
  // EDIT NAVIGATION
  // ==========================================================

  const doctorSearchParams =
    new URLSearchParams();

  if (facilityId) {
    doctorSearchParams.set(
      "facility",
      facilityId
    );
  }

  if (departmentId) {
    doctorSearchParams.set(
      "department",
      departmentId
    );
  }

  doctorSearchParams.set(
    "returnTo",
    "review"
  );

  const doctorsHref =
    `/bookings/doctors?${doctorSearchParams.toString()}`;

  const dateTimeHref = provider?.id
    ? `/bookings/${provider.id}/select-date-time?returnTo=review`
    : doctorsHref;

  const patientEditHref =
    "/bookings/patient-information?returnTo=review";

  // ==========================================================
  // VALIDATION
  // ==========================================================

  const hasCompleteBooking =
    Boolean(provider?.id) &&
    Boolean(booking?.date) &&
    Boolean(booking?.time) &&
    Boolean(service?.name) &&
    Boolean(patient?.fullName?.trim()) &&
    Boolean(patient?.phone) &&
    Boolean(patient?.email?.trim());

  // ==========================================================
  // EDIT SERVICE
  // ==========================================================

  function handleServiceChange(event) {
    const selectedService =
      availableServices.find(
        (item) =>
          item.id === event.target.value
      );

    if (!selectedService) return;

    updateBooking({
      service: {
        ...selectedService,
      },
    });

    setEditingService(false);
  }

  // ==========================================================
  // CONFIRM BOOKING
  // ==========================================================

  function handleConfirm() {
    if (
      !hasCompleteBooking ||
      confirming
    ) {
      return;
    }

    setConfirming(true);

    // A previously confirmed booking keeps its reference.
    // A new booking receives a unique reference.
    const reference =
      booking.status === "confirmed" &&
      booking.reference
        ? booking.reference
        : generateBookingReference();

    // Save the booking to the shared appointments
    // collection without overwriting other bookings.
    confirmBooking(reference);

    router.push("/bookings/confirm");
  }

  // ==========================================================
  // USER INTERFACE
  // ==========================================================

  return (
    <div className="site-frame pb-12 pt-7 sm:pb-16 sm:pt-9">
      {/* PAGE HEADING */}
      <h1 className="mb-4 text-[30px] font-bold text-black sm:text-[34px]">
        Review your booking
      </h1>

      {/* MAIN CARDS */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* ===================================================
            APPOINTMENT DETAILS
        =================================================== */}

        <section className="overflow-hidden rounded-[18px] border border-[#a9a9a9] bg-white">
          <div className="px-4 pb-2 pt-3">
            <h2 className="text-[18px] font-bold text-black">
              Appointment Details
            </h2>

            <p className="text-[15px] text-[#666]">
              Here is a summary of your selected appointment.
            </p>
          </div>

          {/* PROVIDER */}
          <AppointmentRow
            icon={UserRound}
            label="Provider"
            title={provider?.name}
            subtitle={provider?.specialty}
            editHref={doctorsHref}
            editLabel="doctor"
          />

          {/* SERVICE */}
          <AppointmentRow
            icon={Stethoscope}
            label="Service"
            editLabel="service"
            onEdit={() =>
              setEditingService(
                (current) => !current
              )
            }
          >
            {editingService ? (
              <select
                aria-label="Select service"
                value={service?.id || ""}
                onChange={handleServiceChange}
                className="w-full max-w-[260px] rounded-lg border border-[#0cad4a] bg-white px-3 py-2 text-[14px] text-black outline-none"
              >
                <option
                  value=""
                  disabled
                >
                  Select Service
                </option>

                {availableServices.map(
                  (item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  )
                )}
              </select>
            ) : (
              <>
                <p className="font-medium text-[#171717]">
                  {service?.name ||
                    "Service not selected"}
                </p>

                {service?.description && (
                  <p className="mt-0.5 text-[14px] leading-5 text-[#6d6d6d]">
                    {service.description}
                  </p>
                )}
              </>
            )}
          </AppointmentRow>

          {/* DATE AND TIME */}
          <AppointmentRow
            icon={CalendarDays}
            label="Date & Time"
            title={formatDate(
              booking?.date
            )}
            subtitle={booking?.time}
            editHref={dateTimeHref}
            editLabel="appointment date and time"
          />

          {/* PATIENT ROW REMOVED AS REQUESTED */}

          {/* FACILITY */}
          <AppointmentRow
            icon={MapPin}
            label="Facility"
            title={facilityName}
            subtitle={
              provider?.location ||
              facility?.location
            }
            editHref="/?returnTo=review"
            editLabel="facility"
          />
        </section>

        {/* ===================================================
            PATIENT INFORMATION
        =================================================== */}

        <section className="overflow-hidden rounded-[18px] border border-[#a9a9a9] bg-white">
          <div className="flex items-start justify-between gap-4 px-4 pb-2 pt-3">
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                <UserRound className="size-5" />
              </div>

              <div>
                <h2 className="text-[18px] font-bold text-black">
                  Patient Information
                </h2>

                <p className="text-[15px] text-[#666]">
                  Please make sure your details are correct.
                </p>
              </div>
            </div>

            <EditPencil
              href={patientEditHref}
              label="patient information"
            />
          </div>

          {/* FULL NAME */}
          <PatientRow
            icon={UserRound}
            label="Full Name"
            value={patient?.fullName}
          />

          {/* PHONE NUMBER */}
          <PatientRow
            icon={Phone}
            label="Phone Number"
            value={patient?.phone}
          />

          {/* EMAIL ADDRESS */}
          <PatientRow
            icon={Mail}
            label="Email Address"
            value={patient?.email}
          />

          {/* DATE OF BIRTH — OPTIONAL */}
          {Boolean(patient?.dateOfBirth?.trim()) && (
            <PatientRow
              icon={CalendarDays}
              label="Date of Birth"
              value={formatBirthDate(
                patient.dateOfBirth
              )}
            />
          )}

          {/* GENDER — OPTIONAL */}
          {Boolean(patient?.gender?.trim()) && (
            <PatientRow
              icon={UserRound}
              label="Gender"
              value={patient.gender}
            />
          )}

          {/* REASON FOR VISIT — OPTIONAL */}
          {Boolean(patient?.reasonForVisit?.trim()) && (
            <PatientRow
              icon={UserRound}
              label="Reason for Visit"
              value={patient.reasonForVisit}
            />
          )}
        </section>
      </div>

      {/* MISSING BOOKING DETAILS */}
      {!hasCompleteBooking && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-[#e4ca9d] bg-[#fff8eb] px-5 py-4 text-[14px] text-[#8b5e21]"
        >
          Some booking details are missing.
          Please use the edit buttons to
          complete your appointment information.
        </div>
      )}

      {/* ACTION BUTTONS */}
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* BACK */}
        <Link
          href="/bookings/patient-information?returnTo=review"
          className="inline-flex min-h-[58px] w-full items-center justify-center gap-4 rounded-[18px] border border-[#0cad4a] px-8 font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3] sm:w-[270px]"
        >
          <ArrowLeft className="size-5" />
          Back
        </Link>

        {/* CONFIRM BOOKING */}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={
            !hasCompleteBooking ||
            confirming
          }
          className="inline-flex min-h-[58px] w-full items-center justify-center gap-4 rounded-[18px] bg-[#0cad4a] px-8 text-[17px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50 sm:w-[285px]"
        >
          {confirming
            ? "Confirming..."
            : "Confirm Booking"}

          <CheckCircle2 className="size-5" />
        </button>
      </div>
    </div>
  );
}
