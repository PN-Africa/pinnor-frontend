
"use client";

import { useRef, useState } from "react";

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  Search,
  ShieldCheck,
  Stethoscope,
  Ticket,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

// ============================================================
// HELPERS
// ============================================================

function text(value) {
  if (typeof value === "string") return value.trim();

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return "";
}

function firstText(...values) {
  for (const value of values) {
    const result = text(value);
    if (result) return result;
  }

  return "";
}

function formatDate(value) {
  const raw = text(value);
  if (!raw) return "";

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? `${raw}T12:00:00`
      : raw
  );

  if (Number.isNaN(date.getTime())) return raw;

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  const raw = text(value);
  if (!raw) return "";

  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(raw)) {
    return raw.slice(0, 5);
  }

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function extractBooking(result) {
  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result)
  ) {
    return null;
  }

  const candidates = [
    result.data?.booking,
    result.data?.appointment,
    result.booking,
    result.appointment,
    result.data,
    result,
  ];

  return (
    candidates.find(
      (candidate) =>
        candidate &&
        typeof candidate === "object" &&
        !Array.isArray(candidate)
    ) || null
  );
}

function getBookingDetails(record) {
  if (!record) return null;

  const patient =
    record.patient && typeof record.patient === "object"
      ? record.patient
      : {};

  const provider =
    record.provider && typeof record.provider === "object"
      ? record.provider
      : {};

  const service =
    record.service && typeof record.service === "object"
      ? record.service
      : {};

  const slot =
    record.slot && typeof record.slot === "object"
      ? record.slot
      : {};

  return {
    reference: firstText(
      record.booking_reference,
      record.bookingReference,
      record.reference
    ),

    patientName: firstText(
      record.patient_name,
      record.patientName,
      patient.full_name,
      patient.fullName,
      patient.name
    ),

    providerName: firstText(
      provider.name,
      record.provider_name,
      record.providerName
    ),

    serviceName: firstText(
      service.name,
      record.service_name,
      record.serviceName
    ),

    status: firstText(record.status),

    date: firstText(
      record.appointment_date,
      record.appointmentDate,
      record.date,
      slot.start_time,
      slot.startTime,
      record.start_time,
      record.startTime
    ),

    startTime: firstText(
      record.start_time,
      record.startTime,
      slot.start_time,
      slot.startTime
    ),

    endTime: firstText(
      record.end_time,
      record.endTime,
      slot.end_time,
      slot.endTime
    ),
  };
}

// ============================================================
// DETAIL ROW
// ============================================================

function DetailRow({ icon: Icon, label, value }) {
  if (!value) return null;

  return (
    <div className="grid gap-3 border-b border-[#dedede] px-3 py-4 last:border-b-0 sm:grid-cols-[175px_1fr] sm:items-center">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
          <Icon className="size-5" aria-hidden="true" />
        </div>

        <span className="text-[14px] font-medium text-[#303030]">
          {label}
        </span>
      </div>

      <span className="min-w-0 break-words text-[14px] font-semibold text-[#202020]">
        {value}
      </span>
    </div>
  );
}

// ============================================================
// GUEST BOOKING LOOKUP
// ============================================================

export default function GuestBookingLookup() {
  const [reference, setReference] = useState("");
  const [patientEmail, setPatientEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");

  const [result, setResult] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const submittingRef = useRef(false);
  const cancellingRef = useRef(false);

  // ==========================================================
  // LOOKUP
  // ==========================================================

  function handleFieldChange(setter, value) {
    setter(value);
    setError("");
    setCancelError("");
    setCancelSuccess("");
    setResult(null);
    setShowCancelModal(false);
  }

  async function lookupBooking(
    bookingReference,
    email,
    showLoading = true
  ) {
    if (showLoading) {
      setLoading(true);
      setError("");
    }

    try {
      const response = await fetch(
        "/api/pinnor/bookings/lookup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            reference: bookingReference,
            patientEmail: email,
          }),
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => null);

      if (
        !response.ok ||
        !data ||
        data.success === false
      ) {
        throw new Error(
          data?.message || "Unable to retrieve your booking."
        );
      }

      const booking = extractBooking(data);

      if (!booking) {
        throw new Error(
          "The booking service returned an unexpected response."
        );
      }

      setResult(booking);
      return booking;
    } catch (err) {
      if (showLoading) {
        setError(
          err?.message || "Unable to retrieve your booking."
        );
      }

      throw err;
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    const normalizedReference = reference.trim();
    const normalizedEmail = patientEmail.trim().toLowerCase();

    if (!normalizedReference || !normalizedEmail) {
      setError(
        "Please enter your booking reference and email address."
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    submittingRef.current = true;
    setError("");
    setCancelError("");
    setCancelSuccess("");
    setResult(null);

    try {
      await lookupBooking(
        normalizedReference,
        normalizedEmail,
        true
      );
    } catch {
      // Error handled inside lookupBooking.
    } finally {
      submittingRef.current = false;
    }
  }

  // ==========================================================
  // CANCELLATION
  // ==========================================================

  async function handleCancelBooking() {
    if (cancellingRef.current) return;

    const bookingReference = firstText(
      details?.reference,
      reference
    );

    const email = patientEmail.trim().toLowerCase();

    if (!bookingReference || !email) {
      setCancelError(
        "Booking reference and email are required to cancel."
      );
      setShowCancelModal(false);
      return;
    }

    cancellingRef.current = true;
    setCancelling(true);
    setCancelError("");
    setCancelSuccess("");

    try {
      const response = await fetch(
        "/api/pinnor/bookings/cancel",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            bookingReference,
            patientEmail: email,
          }),
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => null);

      if (
        !response.ok ||
        !data ||
        data.success === false
      ) {
        throw new Error(
          data?.message ||
            "Unable to cancel this booking. Please try again."
        );
      }

      setCancelSuccess(
        data?.message ||
          "Your booking cancellation was successful."
      );

      setShowCancelModal(false);

      try {
        await lookupBooking(
          bookingReference,
          email,
          false
        );
      } catch {
        // Cancellation has succeeded even if refresh fails.
      }
    } catch (err) {
      setCancelError(
        err?.message ||
          "Unable to cancel this booking. Please try again."
      );
    } finally {
      cancellingRef.current = false;
      setCancelling(false);
    }
  }

  const details = result ? getBookingDetails(result) : null;

  const normalizedStatus = text(details?.status).toLowerCase();

  const isCancelled = normalizedStatus.includes("cancel");

  const inputClass =
    "h-[54px] w-full rounded-[10px] border border-[#a5a5a5] bg-white px-4 text-[15px] text-[#202020] outline-none transition placeholder:text-[#888] focus:border-[#0cad4a] focus:ring-1 focus:ring-[#0cad4a]";

  // ==========================================================
  // INTERFACE
  // ==========================================================

  return (
    <main className="bg-white pb-14 pt-9 sm:pb-20 sm:pt-12">
      <div className="site-frame">

        <header className="mb-7">
          <h1 className="text-[26px] font-bold text-[#111] sm:text-[32px]">
            Find Your Booking
          </h1>

          <p className="mt-2 max-w-[650px] text-[15px] leading-6 text-[#707070]">
            Booked as a guest? Enter your booking
            reference and the email address used
            for your appointment.
          </p>
        </header>

        {/* LOOKUP FORM */}
        <section className="max-w-[750px] overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white px-5 py-7 shadow-sm sm:px-8">

          <div className="mb-6 flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
              <Search className="size-7" />
            </div>

            <div>
              <h2 className="text-[19px] font-bold text-[#181818]">
                Guest Booking Lookup
              </h2>

              <p className="mt-1 text-[13px] leading-5 text-[#777]">
                Retrieve your appointment directly
                from Pinnor&apos;s booking service.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="guestReference"
                className="mb-2 block text-[15px] font-semibold text-[#222]"
              >
                Booking Reference*
              </label>

              <div className="relative">
                <Ticket
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#777]"
                  aria-hidden="true"
                />

                <input
                  id="guestReference"
                  type="text"
                  required
                  autoComplete="off"
                  value={reference}
                  onChange={(event) =>
                    handleFieldChange(setReference, event.target.value)
                  }
                  placeholder="Enter your booking reference"
                  className={`${inputClass} pl-12`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="guestEmail"
                className="mb-2 block text-[15px] font-semibold text-[#222]"
              >
                Email Address*
              </label>

              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#777]"
                  aria-hidden="true"
                />

                <input
                  id="guestEmail"
                  type="email"
                  required
                  autoComplete="email"
                  value={patientEmail}
                  onChange={(event) =>
                    handleFieldChange(setPatientEmail, event.target.value)
                  }
                  placeholder="Enter your booking email"
                  className={`${inputClass} pl-12`}
                />
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[10px] border border-[#a5d9b7] bg-[#e6f8ed] px-4 py-3">
              <ShieldCheck
                className="mt-0.5 size-5 shrink-0 text-[#0cad4a]"
                aria-hidden="true"
              />

              <p className="text-[13px] leading-5 text-[#476b53]">
                Your reference and email are used
                to look up your booking. No account
                is required.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700"
              >
                <AlertCircle className="mt-0.5 size-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || cancelling}
              className="inline-flex min-h-[55px] w-full items-center justify-center gap-3 rounded-[15px] bg-[#0cad4a] px-6 text-[16px] font-semibold text-white transition hover:bg-[#099b42] disabled:cursor-not-allowed disabled:opacity-60 sm:w-[260px]"
            >
              {loading ? "Finding booking..." : "Find My Booking"}
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* BOOKING DETAILS */}
        {details && (
          <section
            aria-live="polite"
            className="mt-7 max-w-[750px] overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="flex items-start gap-4 border-b border-[#dedede] pb-5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                <CheckCircle2 className="size-7" aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-[21px] font-bold text-[#171717]">
                  Booking Found
                </h2>

                <p className="mt-1 text-[14px] leading-5 text-[#707070]">
                  The booking service returned your appointment information.
                </p>
              </div>
            </div>

            <div className="mt-2">
              <DetailRow icon={Ticket} label="Reference" value={details.reference} />
              <DetailRow icon={UserRound} label="Patient" value={details.patientName} />
              <DetailRow icon={UserRound} label="Provider" value={details.providerName} />
              <DetailRow icon={Stethoscope} label="Service" value={details.serviceName} />
              <DetailRow icon={CalendarDays} label="Date" value={formatDate(details.date)} />
              <DetailRow icon={Clock3} label="Start Time" value={formatTime(details.startTime)} />
              <DetailRow icon={Clock3} label="End Time" value={formatTime(details.endTime)} />
              <DetailRow icon={CheckCircle2} label="Status" value={details.status} />
            </div>

            {cancelSuccess && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-[10px] border border-green-200 bg-green-50 px-4 py-3 text-[14px] text-green-800"
              >
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                <span>{cancelSuccess}</span>
              </div>
            )}

            {cancelError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700"
              >
                <AlertCircle className="mt-0.5 size-5 shrink-0" />
                <span>{cancelError}</span>
              </div>
            )}

            {!isCancelled && (
              <div className="mt-6 border-t border-[#dedede] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setCancelError("");
                    setShowCancelModal(true);
                  }}
                  disabled={cancelling || loading}
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-[12px] border border-red-300 bg-white px-6 text-[15px] font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <XCircle className="size-5" aria-hidden="true" />
                  Cancel Booking
                </button>

                <p className="mt-2 text-[12px] leading-5 text-[#777]">
                  Cancellation is subject to the booking service&apos;s cancellation policy.
                </p>
              </div>
            )}

            <p className="mt-4 text-[12px] leading-5 text-[#777]">
            </p>
          </section>
        )}
      </div>

      {/* ======================================================
          CUSTOM CANCELLATION MODAL
      ====================================================== */}

      {showCancelModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 px-4 py-6"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !cancelling
            ) {
              setShowCancelModal(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancelModalTitle"
            aria-describedby="cancelModalDescription"
            className="relative w-full max-w-[460px] rounded-[20px] bg-white p-6 shadow-2xl sm:p-8"
          >
            {!cancelling && (
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                aria-label="Close cancellation confirmation"
                className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-[#777] transition hover:bg-gray-100 hover:text-[#222]"
              >
                <X className="size-5" />
              </button>
            )}

            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-50 text-red-600">
              <XCircle className="size-9" aria-hidden="true" />
            </div>

            <div className="mt-5 text-center">
              <h2
                id="cancelModalTitle"
                className="text-[23px] font-bold text-[#171717]"
              >
                Cancel Appointment?
              </h2>

              <p
                id="cancelModalDescription"
                className="mt-3 text-[14px] leading-6 text-[#707070]"
              >
                Are you sure you want to cancel this appointment?
                This action may not be reversible.
              </p>
            </div>

            <div className="mt-5 rounded-[12px] border border-[#e5e5e5] bg-[#fafafa] p-4 text-center">
              <p className="text-[12px] font-medium uppercase tracking-wide text-[#888]">
                Booking reference
              </p>

              <p className="mt-1 text-[16px] font-bold text-[#222]">
                {details?.reference || reference}
              </p>

              {details?.date && (
                <p className="mt-1 text-[13px] text-[#666]">
                  {formatDate(details.date)}
                </p>
              )}
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowCancelModal(false)}
                className="min-h-[50px] rounded-[11px] border border-[#ccc] bg-white px-4 text-[14px] font-semibold text-[#333] transition hover:bg-gray-50 disabled:opacity-60"
              >
                Keep My Booking
              </button>

              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelBooking}
                className="min-h-[50px] rounded-[11px] bg-red-600 px-4 text-[14px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling
                  ? "Cancelling..."
                  : "Yes, Cancel Booking"}
              </button>
            </div>

            {cancelling && (
              <p
                role="status"
                className="mt-4 text-center text-[13px] text-[#777]"
              >
                Please wait while we process your cancellation.
              </p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
