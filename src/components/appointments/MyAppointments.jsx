
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LogOut,
  MapPin,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";

const TABS = ["Upcoming", "Past", "Cancelled"];

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function formatDate(value) {
  const dateString = cleanString(value);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return "—";
  }

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(value) {
  return cleanString(value) || "—";
}

function getAppointmentStatus(appointment) {
  return cleanString(appointment?.status).toLowerCase();
}

function isPastAppointment(appointment) {
  const date = cleanString(appointment?.appointment_date);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const todayParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const parts = Object.fromEntries(
    todayParts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  const today = `${parts.year}-${parts.month}-${parts.day}`;

  return date < today;
}

function getAppointmentCategory(appointment) {
  const status = getAppointmentStatus(appointment);

  if (status === "cancelled" || status === "canceled") {
    return "Cancelled";
  }

  if (status === "completed" || isPastAppointment(appointment)) {
    return "Past";
  }

  return "Upcoming";
}

function getResponseRecords(result) {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.appointments)) return result.appointments;
  if (Array.isArray(result?.data?.appointments)) {
    return result.data.appointments;
  }

  throw new Error(
    "The appointments service returned an unexpected response."
  );
}

export default function MyAppointments() {
  const router = useRouter();

  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  // ==========================================================
  // FETCH APPOINTMENTS
  // ==========================================================

  const fetchAppointments = useCallback(
    async (signal) => {
      setLoading(true);
      setPageError("");
      setLoadFailed(false);

      try {
        const response = await fetch("/api/appointments/mine", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
          ...(signal ? { signal } : {}),
        });

        const result = await response.json().catch(() => null);

        if (response.status === 401) {
          router.replace("/login");
          return false;
        }

        if (!response.ok || !result || result.success === false) {
          throw new Error(
            cleanString(result?.message) ||
              "Unable to load your appointments."
          );
        }

        const records = getResponseRecords(result);

        setAppointments(
          records.filter(
            (record) =>
              record &&
              typeof record === "object" &&
              !Array.isArray(record)
          )
        );

        return true;
      } catch (error) {
        if (error?.name === "AbortError") return false;

        setLoadFailed(true);
        setPageError(
          error?.message || "Unable to load your appointments."
        );

        return false;
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [router]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchAppointments(controller.signal);

    return () => controller.abort();
  }, [fetchAppointments]);

  // ==========================================================
  // LOGOUT
  // ==========================================================

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setPageError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setPageError(error?.message || "Unable to log out.");
      setLoggingOut(false);
    }
  }

  // ==========================================================
  // OPEN / CLOSE CANCELLATION MODAL
  // ==========================================================

  function openCancelModal(appointment) {
    if (cancellingId !== null) return;

    setPageError("");
    setSuccessMessage("");
    setSelectedAppointment(appointment);
  }

  function closeCancelModal() {
    if (cancellingId !== null) return;

    setSelectedAppointment(null);
  }

  // ==========================================================
  // AUTHENTICATED CANCELLATION
  // ==========================================================

  async function handleCancel() {
    const appointmentId = selectedAppointment?.id;

    if (!appointmentId || cancellingId !== null) return;

    setCancellingId(appointmentId);
    setPageError("");
    setSuccessMessage("");

    try {
      const response = await fetch(
        `/api/appointments/${encodeURIComponent(
          String(appointmentId)
        )}/my-cancel`,
        {
          method: "PATCH",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result = await response.json().catch(() => null);

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !result || result.success === false) {
        throw new Error(
          cleanString(result?.message) ||
            "Unable to cancel this appointment."
        );
      }

      setSelectedAppointment(null);

      // Confirm the updated status from the backend.
      const refreshed = await fetchAppointments();

      if (refreshed) {
        setActiveTab("Cancelled");
        setSuccessMessage("Your appointment has been cancelled successfully.");
      } else {
        setPageError(
          "Your cancellation was submitted, but we couldn't refresh your appointments. Please reload the page."
        );
      }
    } catch (error) {
      setPageError(
        error?.message || "Unable to cancel this appointment."
      );
    } finally {
      setCancellingId(null);
    }
  }

  // ==========================================================
  // FILTER APPOINTMENTS
  // ==========================================================

  const appointmentCounts = {
    Upcoming: 0,
    Past: 0,
    Cancelled: 0,
  };

  for (const appointment of appointments) {
    appointmentCounts[getAppointmentCategory(appointment)] += 1;
  }

  const filteredAppointments = appointments.filter(
    (appointment) =>
      getAppointmentCategory(appointment) === activeTab
  );

  if (loading) {
    return (
      <div className="site-frame min-h-[500px] py-12">
        <p className="text-[#707070]">Loading appointments...</p>
      </div>
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="site-frame pb-12 pt-8 sm:pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[32px] font-bold text-black sm:text-[36px]">
          My Appointments
        </h1>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex min-h-[48px] w-fit items-center justify-center gap-3 rounded-[12px] border border-[#d2d2d2] px-5 text-[15px] font-semibold text-[#333] transition hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut className="size-5" />
          {loggingOut ? "Logging out..." : "Log Out"}
        </button>
      </div>

      {pageError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" />
          {pageError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          {successMessage}
        </div>
      )}

      {loadFailed && (
        <button
          type="button"
          onClick={() => fetchAppointments()}
          className="mt-4 rounded-[10px] border border-[#0cad4a] px-5 py-2 font-semibold text-[#0cad4a] hover:bg-[#eefbf3]"
        >
          Retry loading appointments
        </button>
      )}

      {!loadFailed && (
        <section className="mt-7 overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white shadow-sm">
          <div className="flex items-stretch gap-2 overflow-x-auto border-b border-[#bdbdbd] px-5 py-4 sm:gap-5 sm:px-8">
            {TABS.map((tab) => {
              const active = activeTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative flex min-w-[105px] flex-col items-start gap-2 px-3 py-2 text-left transition sm:min-w-[140px] ${
                    active ? "font-semibold text-black" : "text-[#777]"
                  }`}
                >
                  <span className="text-[15px]">{tab}</span>

                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-[9px] border text-sm font-bold tabular-nums ${
                      active
                        ? "border-[#0cad4a] bg-[#d9f7e4] text-[#0cad4a]"
                        : "border-[#d2d2d2] bg-[#f7f7f7] text-[#555]"
                    }`}
                  >
                    {appointmentCounts[tab]}
                  </span>

                  {active && (
                    <span className="absolute bottom-[-16px] left-3 right-3 h-[3px] rounded-full bg-[#0cad4a]" />
                  )}
                </button>
              );
            })}
          </div>

          {filteredAppointments.length > 0 ? (
            <div className="divide-y divide-[#d2d2d2]">
              {filteredAppointments.map((appointment, index) => {
                const status = getAppointmentStatus(appointment);

                const isCancelled =
                  status === "cancelled" || status === "canceled";

                const isCompleted = status === "completed";

                const provider = appointment.provider || {};
                const service = appointment.service || {};

                const providerName = cleanString(provider.name);
                const specialty = cleanString(provider.specialty);
                const facilityName = cleanString(provider.facility);

                const address =
                  cleanString(provider.address) ||
                  cleanString(provider.location);

                const serviceName = cleanString(service.name);
                const serviceDescription = cleanString(service.description);

                const reference = cleanString(
                  appointment.booking_reference
                );

                const hasAppointmentId =
                  appointment.id !== null &&
                  appointment.id !== undefined &&
                  String(appointment.id).trim() !== "";

                const canCancel =
                  hasAppointmentId &&
                  !isCancelled &&
                  !isCompleted &&
                  !isPastAppointment(appointment) &&
                  [
                    "confirmed",
                    "pending",
                    "booked",
                    "scheduled",
                  ].includes(status);

                return (
                  <div
                    key={appointment.id || reference || index}
                    className="p-5 sm:p-7"
                  >
                    <div className="flex flex-col gap-4 border-b border-[#d2d2d2] pb-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                          <UserRound className="size-8" />
                        </div>

                        <div>
                          <h2 className="text-[20px] font-bold text-black">
                            {providerName || "Provider details unavailable"}
                          </h2>

                          {specialty && (
                            <p className="mt-1 text-[15px] text-[#6f6f6f]">
                              {specialty}
                            </p>
                          )}

                          {reference && (
                            <p className="mt-1 break-all text-sm text-[#707070]">
                              Reference: {reference}
                            </p>
                          )}
                        </div>
                      </div>

                      {status && (
                        <span
                          className={`inline-flex w-fit items-center justify-center rounded-full px-6 py-2 text-[15px] font-medium text-white ${
                            isCancelled
                              ? "bg-[#e63946]"
                              : isCompleted
                                ? "bg-[#555]"
                                : "bg-[#0cad4a]"
                          }`}
                        >
                          {appointment.status}
                        </span>
                      )}
                    </div>

                    <div className="space-y-4 py-6">
                      <div className="flex items-start gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                          <Stethoscope className="size-5" />
                        </div>

                        <div>
                          <p className="font-medium text-black">
                            {serviceName || "Service details unavailable"}
                          </p>

                          {serviceDescription && (
                            <p className="mt-0.5 text-[14px] text-[#707070]">
                              {serviceDescription}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                          <CalendarDays className="size-5" />
                        </div>

                        <p className="font-medium text-black">
                          {formatDate(appointment.appointment_date)}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                          <Clock3 className="size-5" />
                        </div>

                        <p className="font-medium text-black">
                          {formatTime(appointment.start_time)}
                          {appointment.end_time && (
                            <>{" - "}{formatTime(appointment.end_time)}</>
                          )}
                        </p>
                      </div>

                      {(facilityName || address) && (
                        <div className="flex items-start gap-4">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                            <MapPin className="size-5" />
                          </div>

                          <div>
                            {facilityName && (
                              <p className="font-medium text-black">
                                {facilityName}
                              </p>
                            )}

                            {address && (
                              <p className="mt-0.5 text-[14px] text-[#707070]">
                                {address}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 border-t border-[#d2d2d2] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <Link
                        href="/"
                        className="inline-flex min-h-[58px] w-full items-center justify-center gap-4 rounded-[18px] bg-[#0cad4a] px-8 text-[17px] font-semibold text-white transition hover:bg-[#099a42] sm:w-[290px]"
                      >
                        Back to home page
                        <ArrowRight className="size-5" />
                      </Link>

                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => openCancelModal(appointment)}
                          disabled={cancellingId !== null}
                          className="inline-flex min-h-[58px] w-full items-center justify-center gap-4 rounded-[18px] bg-[#f9dcdc] px-8 text-[17px] font-semibold text-[#ef1c24] transition hover:bg-[#f5cccc] disabled:cursor-not-allowed disabled:opacity-60 sm:w-[290px]"
                        >
                          Cancel
                          <X className="size-5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[330px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                <CalendarDays className="size-8" />
              </div>

              <h2 className="mt-5 text-[21px] font-bold text-black">
                {activeTab === "Upcoming"
                  ? "No upcoming appointments"
                  : activeTab === "Past"
                    ? "No past appointments"
                    : "No cancelled appointments"}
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
      )}

      {/* CANCELLATION CONFIRMATION MODAL */}
      {selectedAppointment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              cancellingId === null
            ) {
              closeCancelModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-appointment-title"
            className="relative w-full max-w-[460px] rounded-[20px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={closeCancelModal}
              disabled={cancellingId !== null}
              aria-label="Close confirmation"
              className="absolute right-5 top-5 rounded-full p-2 text-[#777] transition hover:bg-[#f2f2f2] disabled:opacity-50"
            >
              <X className="size-5" />
            </button>

            <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="size-7" />
            </div>

            <h2
              id="cancel-appointment-title"
              className="mt-5 text-[23px] font-bold text-black"
            >
              Cancel appointment?
            </h2>

            <p className="mt-3 text-[15px] leading-6 text-[#666]">
              Are you sure you want to cancel this appointment? This action
              cannot be undone.
            </p>

            {selectedAppointment.booking_reference && (
              <div className="mt-4 rounded-[12px] bg-[#f7f7f7] p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-[#777]">
                  Booking reference
                </p>
                <p className="mt-1 break-all font-semibold text-black">
                  {selectedAppointment.booking_reference}
                </p>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancellingId !== null}
                className="min-h-[50px] flex-1 rounded-[12px] border border-[#d2d2d2] px-5 font-semibold text-[#333] transition hover:bg-[#f5f5f5] disabled:opacity-50"
              >
                Keep appointment
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={cancellingId !== null}
                className="min-h-[50px] flex-1 rounded-[12px] bg-[#e63946] px-5 font-semibold text-white transition hover:bg-[#cc2936] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingId !== null
                  ? "Cancelling..."
                  : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
