"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Printer,
} from "lucide-react";

import BookingActivity from "@/components/admin/BookingActivity";
import { usePinnorAdminAppointments } from "@/lib/use-pinnor-admin-appointments";
import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";

const LAGOS = "Africa/Lagos";

function first(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== "") ?? "";
}

function datePart(value) {
  const text = String(value || "");
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  return "";
}

function formatDate(value) {
  const day = datePart(value);
  if (!day) return "Not recorded";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

function formatTime(value) {
  const text = String(value || "").trim();
  if (!text) return "Not recorded";

  // Full timestamps must be shown in Lagos local time.
  if (/^\d{4}-\d{2}-\d{2}T/.test(text)) {
    const date = new Date(text);
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: LAGOS,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(date);
    }
  }

  const match = text.match(/^(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*(AM|PM))?$/i);
  if (!match) return text;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (minute > 59 || hour > 23) return text;
  if (match[3]) {
    if (hour < 1 || hour > 12) return text;
    hour = (hour % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0);
  }
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

function formatCreatedAt(value) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: LAGOS,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getInitials(name) {
  return String(name || "Patient")
    .trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0].toUpperCase()).join("");
}

function formatStatus(value) {
  const status = String(value || "pending").toLowerCase();
  return status.charAt(0).toUpperCase() + status.slice(1);
}

const STATUS_STYLES = {
  confirmed: "bg-[#dcf8e7] text-[#12954e]",
  completed: "bg-[#e8efff] text-[#5074b7]",
  cancelled: "bg-[#fee4e4] text-[#bc4343]",
};

function DetailField({ label, children }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-[#888]">{label}</p>
      <p className="mt-1 break-words text-[14px] font-medium text-[#333]">
        {children || "Not provided"}
      </p>
    </div>
  );
}

// The Admin Bookings table uses booking_reference || reference || id.
// Match that exact key, then normalize the backend's snake_case fields
// into the shape consumed by this page and BookingActivity.
function normalizeAppointment(item, providerMap, serviceMap) {
  const reference = String(first(item.booking_reference, item.reference, item.id));
  const rawPatient = item.patient && typeof item.patient === "object" ? item.patient : {};
  const rawProvider = item.provider && typeof item.provider === "object" ? item.provider : {};
  const rawService = item.service && typeof item.service === "object" ? item.service : {};

  const providerId = String(first(item.provider_id, item.providerId, rawProvider.id));
  const serviceId = String(first(item.service_id, item.serviceId, rawService.id));
  const catalogProvider = providerMap.get(providerId) || {};
  const catalogService = serviceMap.get(serviceId) || {};

  const patient = {
    ...rawPatient,
    fullName: first(item.patient_name, rawPatient.fullName, rawPatient.name),
    name: first(item.patient_name, rawPatient.name, rawPatient.fullName),
    email: first(item.patient_email, rawPatient.email),
    phone: first(item.patient_phone, rawPatient.phone, rawPatient.phoneNumber),
    gender: first(item.patient_gender, rawPatient.gender, rawPatient.sex),
    dateOfBirth: first(item.patient_date_of_birth, rawPatient.dateOfBirth, rawPatient.dob),
    message: first(item.patient_message, rawPatient.message),
  };

  const provider = {
    ...catalogProvider,
    ...rawProvider,
    id: providerId,
    name: first(rawProvider.name, catalogProvider.name),
    specialty: first(rawProvider.specialty, catalogProvider.specialty),
    facilityName: first(rawProvider.facilityName, catalogProvider.facilityName),
  };

  const service = {
    ...catalogService,
    ...rawService,
    id: serviceId,
    name: first(rawService.name, catalogService.name),
    durationMinutes: first(
      rawService.durationMinutes,
      rawService.duration_minutes,
      catalogService.durationMinutes,
      catalogService.duration_minutes,
      item.duration_minutes,
      item.durationMinutes
    ),
  };

  return {
    ...item,
    reference,
    patient,
    provider,
    service,
    status: String(item.status || "pending").toLowerCase(),
    date: first(item.appointment_date, item.date, datePart(item.start_time)),
    time: first(item.start_time, item.time),
    patientMessage: first(item.patient_message, item.patientMessage),
    createdAt: first(item.created_at, item.createdAt, item.bookedAt),
  };
}

export default function BookingDetailsPage() {
  const params = useParams();
  const reference = String(
    Array.isArray(params?.reference) ? params.reference[0] : params?.reference || ""
  );

  const {
    appointments = [],
    loading: appointmentsLoading,
    error: appointmentsError,
    refresh,
  } = usePinnorAdminAppointments();

  const {
    providers = [],
    services = [],
  } = usePinnorAdminData();

  const providerMap = useMemo(
    () => new Map(providers.map((provider) => [String(provider.id), provider])),
    [providers]
  );
  const serviceMap = useMemo(
    () => new Map(services.map((service) => [String(service.id), service])),
    [services]
  );

  const appointment = useMemo(() => {
    const item = appointments.find(
      (record) =>
        String(first(record.booking_reference, record.reference, record.id)) === reference
    );
    return item ? normalizeAppointment(item, providerMap, serviceMap) : null;
  }, [appointments, reference, providerMap, serviceMap]);

  if (appointmentsLoading) {
    return <div className="p-10 text-[#777]">Loading booking details...</div>;
  }

  if (appointmentsError || !appointment) {
    return (
      <div className="p-7 lg:p-10">
        <Link href="/admin/bookings" className="inline-flex items-center gap-2 text-[13px] text-[#0cad4a]">
          <ArrowLeft className="size-4" /> Back to bookings
        </Link>
        <h1 className="mt-8 text-[26px] font-bold text-[#222]">
          {appointmentsError ? "Unable to load booking" : "Booking not found"}
        </h1>
        <p className="mt-2 text-[14px] text-[#777]">
          {appointmentsError || "This reference was not found in the live Admin appointments list."}
        </p>
        <button
          type="button"
          onClick={refresh}
          className="mt-5 rounded-lg bg-[#0cad4a] px-5 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const patient = appointment.patient;
  const provider = appointment.provider;
  const service = appointment.service;
  const patientName = patient.fullName || patient.name || "Unnamed Patient";
  const status = appointment.status;
  const duration = Number(service.durationMinutes);
  const durationText = Number.isFinite(duration) && duration > 0
    ? `${duration} minutes` : "Not recorded";
  const facilityName = first(
    provider.facilityName,
    typeof provider.facility === "string" ? provider.facility : provider.facility?.name,
    provider.name
  );

  return (
    <div className="mx-auto w-full max-w-[1300px] px-5 py-8 sm:px-8 lg:px-10">
      <Link href="/admin/bookings" className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0cad4a] hover:underline">
        <ArrowLeft className="size-4" /> Back to bookings
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[30px] font-bold text-[#151515]">Booking Details</h1>
            <span className={`rounded-full px-3 py-1 text-[12px] font-semibold ${STATUS_STYLES[status] || "bg-[#f5eedf] text-[#997329]"}`}>
              {formatStatus(status)}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[#777]">
            Booking ID {appointment.reference} {" | "} Booked {formatCreatedAt(appointment.createdAt)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cfcfcf] px-4 text-[13px] font-medium text-[#555] hover:bg-[#f8f8f8] print:hidden"
        >
          <Printer className="size-4" /> Print
        </button>
      </div>

      <section className="mt-7 rounded-[16px] border border-[#d6d6d6] bg-white p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#333]">Patient details</h2>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex size-[62px] shrink-0 items-center justify-center rounded-full bg-[#daf8e7] text-[19px] font-bold text-[#168b50]">
            {getInitials(patientName)}
          </div>
          <div className="min-w-0">
            <p className="break-words text-[16px] font-bold text-[#222]">{patientName}</p>
            <p className="mt-1 text-[12px] text-[#888]">Booking reference: {appointment.reference}</p>
          </div>
        </div>
        <div className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label="Gender">{patient.gender || patient.sex}</DetailField>
          <DetailField label="Date of birth">{patient.dateOfBirth || patient.dob}</DetailField>
          <DetailField label="Phone">{patient.phone || patient.phoneNumber}</DetailField>
          <DetailField label="Email">{patient.email}</DetailField>
        </div>
      </section>

      <section className="mt-5 rounded-[16px] border border-[#d6d6d6] bg-white p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#333]">Appointment details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-[10px] bg-[#dcf7e8] px-4 py-3">
            <CalendarDays className="size-5 text-[#199e56]" />
            <div>
              <p className="text-[11px] text-[#777]">Date</p>
              <p className="text-[13px] font-medium text-[#333]">{formatDate(appointment.date)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-[10px] bg-[#dcf7e8] px-4 py-3">
            <Clock3 className="size-5 text-[#199e56]" />
            <div>
              <p className="text-[11px] text-[#777]">Time (Lagos)</p>
              <p className="text-[13px] font-medium text-[#333]">{formatTime(appointment.time)}</p>
            </div>
          </div>
          <DetailField label="Service">{service.name}</DetailField>
          <DetailField label="Visit type">
            {appointment.bookingMode || "Not recorded"} {" | "} {durationText}
          </DetailField>
          <DetailField label="Healthcare provider / Facility">{facilityName}</DetailField>
          <DetailField label="Specialist">
            {provider.name}{provider.specialty ? ` | ${provider.specialty}` : ""}
          </DetailField>
        </div>
        {(patient.message || appointment.patientMessage) && (
          <div className="mt-6 border-t border-[#eee] pt-5">
            <DetailField label="Patient message">{patient.message || appointment.patientMessage}</DetailField>
          </div>
        )}
      </section>

      <BookingActivity appointment={appointment} />
    </div>
  );
}
