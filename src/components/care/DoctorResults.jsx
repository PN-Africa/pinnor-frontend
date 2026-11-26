
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  Check,
  Clock3,
  Globe2,
  Heart,
  MapPin,
  Share2,
  ShieldCheck,
  Stethoscope,
  FileText,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

// ============================================================
// HELPERS
// ============================================================

function getInitials(name = "") {
  return String(name)
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function readableText(
  value,
  fallback = "Not specified"
) {
  if (typeof value === "string") {
    return value.trim() || fallback;
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean).join(", ") || fallback;
  }

  if (value && typeof value === "object") {
    return (
      Object.entries(value)
        .map(([key, item]) => {
          const text = Array.isArray(item)
            ? item.join(", ")
            : typeof item === "string"
              ? item
              : "";

          return text ? `${key}: ${text}` : "";
        })
        .filter(Boolean)
        .join(" · ") || fallback
    );
  }

  return fallback;
}

// ============================================================
// DOCTOR CARD
// ============================================================

function DoctorCard({
  doctor,
  facilityName,
  returnTo,
}) {
  const router = useRouter();

  const {
    startNewBooking,
    ready: bookingReady,
  } = useBooking();

  const [activeTab, setActiveTab] =
    useState("about");

  const [favorite, setFavorite] =
    useState(false);

  const [shared, setShared] =
    useState(false);

  const isEditing = returnTo === "review";

  // Use the real Kelvin provider UUID.
  const availabilityHref =
    `/bookings/${encodeURIComponent(
      doctor.id
    )}/select-date-time` +
    (isEditing ? "?returnTo=review" : "");

  // Services already matched by provider_id
  // in the DoctorsPage server component.
  const services = Array.isArray(doctor.services)
    ? doctor.services.filter(
        (service) =>
          service.status === "active"
      )
    : [];

  const qualifications = readableText(
    doctor.qualification,
    ""
  );

  // ==========================================================
  // BOOKING NAVIGATION
  // ==========================================================

  function handleViewAvailability() {
    if (!bookingReady || !doctor.id) {
      return;
    }

    if (!isEditing) {
      // Start a fresh appointment draft.
      // Previously confirmed appointments
      // remain untouched.
      startNewBooking();
    }

    // The availability page will load slots
    // using this real provider UUID.
    router.push(availabilityHref);
  }

  // ==========================================================
  // SHARE DOCTOR PROFILE
  // ==========================================================

  async function handleShare() {
    const params = new URLSearchParams({
      provider: doctor.id,
    });

    const url =
      `${window.location.origin}/bookings/doctors?` +
      params.toString();

    try {
      if (navigator.share) {
        await navigator.share({
          title: doctor.name,
          text: `View ${doctor.name} on Pinnor`,
          url,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShared(true);
      }
    } catch {
      // Sharing cancelled or unavailable.
    }
  }

  // ==========================================================
  // DOCTOR PROFILE UI
  // ==========================================================

  return (
    <article className="w-full">

      {/* DOCTOR PROFILE HEADER */}
      <div className="overflow-hidden rounded-[13px] border border-[#b9d8c8] bg-[#d9f8e8] shadow-[inset_0_2px_4px_rgba(0,0,0,0.09)]">
        <div className="relative flex flex-col gap-5 p-3 sm:flex-row sm:p-4">

          {/* DOCTOR IMAGE / INITIALS */}
          <div className="h-[175px] w-full shrink-0 overflow-hidden rounded-[9px] bg-[#eaf9f1] sm:h-[185px] sm:w-[155px]">
            {doctor.image ? (
              <img
                src={doctor.image}
                alt={doctor.name}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[32px] font-bold text-[#358465]">
                {getInitials(doctor.name)}
              </div>
            )}
          </div>

          {/* DOCTOR DETAILS */}
          <div className="min-w-0 flex-1 pt-2 sm:pr-[95px]">
            <h2 className="text-[22px] font-bold leading-tight text-[#171717]">
              {doctor.name}
            </h2>

            <p className="mt-1 text-[14px] text-[#5e6c63]">
              {doctor.specialty || "Healthcare Provider"}
            </p>

            <p className="mt-2 text-[13px] font-medium capitalize text-[#0cad4a]">
              {doctor.status || "Active"}
            </p>

            <div className="mt-7 grid gap-4 text-[#555] sm:grid-cols-3 sm:gap-3">

              {/* LOCATION */}
              <div className="flex items-start gap-2 sm:border-r sm:border-[#b7d6c5] sm:pr-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#444]" />

                <span className="text-[12px] leading-4">
                  {doctor.location ||
                    facilityName ||
                    "Location not specified"}
                </span>
              </div>

              {/* EXPERIENCE */}
              <div className="flex items-start gap-2 sm:border-r sm:border-[#b7d6c5] sm:pr-3">
                <FileText className="mt-0.5 size-4 shrink-0 text-[#444]" />

                <span className="text-[12px] leading-4">
                  {doctor.experience || "Not specified"}

                  <span className="block">
                    Experience
                  </span>
                </span>
              </div>

              {/* PROFESSIONAL DETAILS */}
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#444]" />

                <span className="text-[12px] leading-4">
                  Professional Details

                  <span className="block break-words">
                    {doctor.licenseNumber
                      ? `License No: ${doctor.licenseNumber}`
                      : qualifications ||
                        "Details not available"}
                  </span>
                </span>
              </div>

            </div>
          </div>

          {/* FAVORITE AND SHARE */}
          <div className="absolute right-3 top-3 flex items-center gap-2">

            <button
              type="button"
              onClick={() =>
                setFavorite((current) => !current)
              }
              aria-label={
                favorite
                  ? `Remove ${doctor.name} from favourites`
                  : `Add ${doctor.name} to favourites`
              }
              aria-pressed={favorite}
              className="flex size-8 items-center justify-center rounded-full bg-white/65 text-[#333] transition hover:bg-white"
            >
              <Heart
                className={`size-[18px] ${
                  favorite
                    ? "fill-[#0cad4a] text-[#0cad4a]"
                    : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#c4d4cb] bg-white/75 px-2 text-[12px] text-[#555] hover:bg-white"
            >
              {shared ? (
                <Check className="size-3.5" />
              ) : (
                <Share2 className="size-3.5" />
              )}

              {shared ? "Copied" : "Share"}
            </button>

          </div>
        </div>
      </div>

      {/* ABOUT AND SERVICES TABS */}
      <div className="mt-3 flex items-center gap-12 border-b border-[#d2d2d2] px-3">
        {[
          { id: "about", label: "About" },
          { id: "services", label: "Services" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            className={`border-b-2 px-1 pb-3 pt-1 text-[14px] transition ${
              activeTab === tab.id
                ? "border-[#0cad4a] font-semibold text-[#0cad4a]"
                : "border-transparent text-[#888] hover:text-[#0cad4a]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB DETAILS */}
      <div className="rounded-b-[15px] border-x border-b border-[#d7d7d7] bg-white px-4 pb-5 pt-5 sm:px-5">
        {activeTab === "about" ? (
          <>
            {/* BIOGRAPHY */}
            <p className="max-w-[750px] text-[14px] leading-[1.55] text-[#666]">
              {doctor.bio ||
                doctor.about ||
                doctor.shortBio ||
                `${doctor.name} provides care in ${
                  doctor.specialty || "healthcare"
                }.`}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-5">

              {/* SPECIALTY */}
              <div className="flex min-h-[88px] items-start gap-3 rounded-[7px] border border-[#ddd] bg-white p-3 shadow-sm">
                <Stethoscope className="mt-1 size-5 shrink-0 text-[#0cad4a]" />

                <div>
                  <p className="text-[12px] text-[#888]">
                    Specialty
                  </p>

                  <p className="mt-1 text-[13px] font-medium text-[#444]">
                    {doctor.specialty || "Not specified"}
                  </p>
                </div>
              </div>

              {/* LANGUAGES */}
              <div className="flex min-h-[88px] items-start gap-3 rounded-[7px] border border-[#ddd] bg-white p-3 shadow-sm">
                <Globe2 className="mt-1 size-5 shrink-0 text-[#0cad4a]" />

                <div>
                  <p className="text-[12px] text-[#888]">
                    Languages
                  </p>

                  <p className="mt-1 text-[13px] font-medium text-[#444]">
                    {readableText(doctor.languages)}
                  </p>
                </div>
              </div>

              {/* WORKING HOURS */}
              <div className="flex min-h-[88px] items-start gap-3 rounded-[7px] border border-[#ddd] bg-white p-3 shadow-sm">
                <Clock3 className="mt-1 size-5 shrink-0 text-[#0cad4a]" />

                <div>
                  <p className="text-[12px] text-[#888]">
                    Working Hours
                  </p>

                  <p className="mt-1 text-[12px] leading-5 text-[#444]">
                    {readableText(
                      doctor.workingHours,
                      "See available appointment slots"
                    )}
                  </p>
                </div>
              </div>

            </div>
          </>
        ) : (
          /* SERVICES TAB */
          <div>
            <h3 className="text-[15px] font-semibold text-[#292929]">
              Services Rendered
            </h3>

            <p className="mt-1 text-[13px] text-[#777]">
              Healthcare services offered by {doctor.name}.
            </p>

            <div className="mt-4 space-y-3">
              {services.length > 0 ? (
                services.map((service) => (
                  <div
                    key={service.id}
                    className="rounded-[9px] border border-[#d9e8df] bg-[#f7fcf9] p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-[#0cad4a]" />

                      <div className="flex-1">
                        <h4 className="text-[14px] font-semibold text-[#333]">
                          {service.name}
                        </h4>

                        {service.description && (
                          <p className="mt-1 text-[13px] leading-5 text-[#666]">
                            {service.description}
                          </p>
                        )}

                        {service.durationMinutes != null && (
                          <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0cad4a]">
                            <Clock3 className="size-3.5" />
                            {service.durationMinutes} minutes
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[14px] text-[#888]">
                  No active services are listed for this provider.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* SERVICES SUMMARY */}
      <div className="mt-4">
        <p className="text-[13px] font-medium uppercase text-[#565656]">
          Services Rendered
        </p>

        <div className="mt-3 flex flex-wrap gap-2.5">
          {services.map((service) => (
            <span
              key={service.id}
              className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#e9fff4] px-3 py-2 text-[12px] text-[#62786a]"
            >
              <Check className="size-3.5 text-[#0cad4a]" />
              {service.name}
            </span>
          ))}

          {services.length === 0 && (
            <p className="text-[13px] text-[#777]">
              Service information is not yet available.
            </p>
          )}
        </div>
      </div>

      {/* BOOK APPOINTMENT */}
      <div className="mt-5">
        <h3 className="text-[16px] font-bold text-[#242424]">
          Book an Appointment
        </h3>

        <p className="mt-1 text-[13px] text-[#666]">
          Choose a convenient date and time to see{" "}
          {doctor.name}.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={handleViewAvailability}
            disabled={!bookingReady || !doctor.id}
            className="inline-flex min-h-[41px] items-center gap-3 rounded-full bg-[#0cad4a] px-5 text-[13px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarCheck2 className="size-4" />
            View Availability
            <ArrowRight className="size-4" />
          </button>

          <CalendarCheck2
            className="size-7 text-[#0cad4a]"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}

// ============================================================
// DOCTOR RESULTS
// ============================================================

export default function DoctorResults({
  doctors = [],
  facilityName = "",
  departmentName = "",
  returnTo = "",
}) {
  // The parent page already provides real,
  // active providers and their matching services.
  const visibleDoctors = Array.isArray(doctors)
    ? doctors
    : [];

  const isEditing = returnTo === "review";

  const backHref = isEditing
    ? "/bookings/review-selection"
    : "/";

  return (
    <section className="bg-white pb-14 pt-[112px]">
      <div className="site-frame">

        {departmentName && (
          <div className="mb-8">
            <h1 className="text-[26px] font-bold text-[#151515]">
              {departmentName}
            </h1>

            <p className="mt-2 text-[14px] text-[#777]">
              Explore doctors
              {facilityName
                ? ` at ${facilityName}`
                : ""}
              .
            </p>
          </div>
        )}

        {visibleDoctors.length > 0 ? (
          <div className="space-y-14 sm:space-y-16">
            {visibleDoctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                facilityName={
                  doctor.facilityName || facilityName
                }
                returnTo={returnTo}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[15px] border border-[#d7e4dc] bg-[#f5faf7] px-6 py-14 text-center">
            <h1 className="text-[24px] font-bold text-[#222]">
              No doctors available
            </h1>

            <p className="mt-2 text-[15px] text-[#666]">
              There are no listed doctors for this selection.
            </p>
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <Link
            href={backHref}
            className="inline-flex min-h-[43px] min-w-[180px] items-center justify-center gap-3 rounded-[12px] border border-[#a5dcb7] px-6 text-[14px] font-medium text-[#0cad4a] hover:bg-[#eafff1]"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>
        </div>
      </div>
    </section>
  );
}
