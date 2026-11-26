
"use client";

import {
  Suspense,
  useEffect,
  useState,
} from "react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

import {
  MOCK_FACILITIES,
  MOCK_DEPARTMENTS,
  MOCK_PROVIDERS,
} from "@/lib/mock-data";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Trusted",
    subtitle: "Provider",
  },
  {
    icon: CalendarDays,
    title: "Easy Online",
    subtitle: "Booking",
  },
  {
    icon: Clock3,
    title: "Saves Time",
    subtitle: "",
  },
  {
    icon: HeartPulse,
    title: "Better Care",
    subtitle: "Management",
  },
];

function HeroContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { booking, ready } = useBooking();

  const isEditingFromReview =
    searchParams.get("returnTo") === "review";

  // Default to the first available partner facility.
  const defaultFacility =
    MOCK_FACILITIES[0]?.id || "";

  const [facility, setFacility] = useState(
    defaultFacility
  );

  const [department, setDepartment] =
    useState("");

  const [initialized, setInitialized] =
    useState(false);

  // ==========================================================
  // RESTORE EXISTING SELECTION WHEN EDITING
  // ==========================================================

  useEffect(() => {
    if (!ready || initialized) return;

    if (isEditingFromReview && booking?.provider) {
      const savedProvider = MOCK_PROVIDERS.find(
        (item) =>
          item.id === booking.provider.id
      );

      if (savedProvider) {
        setFacility(
          savedProvider.facilityId ||
            defaultFacility
        );

        setDepartment(
          savedProvider.departmentId || ""
        );
      }
    }

    setInitialized(true);
  }, [
    ready,
    initialized,
    isEditingFromReview,
    booking?.provider,
    defaultFacility,
  ]);

  const selectedFacility = MOCK_FACILITIES.find(
    (item) => item.id === facility
  );

  const availableDepartments =
    MOCK_DEPARTMENTS.filter((item) =>
      MOCK_PROVIDERS.some(
        (provider) =>
          provider.facilityId === facility &&
          provider.departmentId === item.id
      )
    );

  // ==========================================================
  // SEARCH HANDLERS
  // ==========================================================

  function handleFacilityChange(event) {
    setFacility(event.target.value);
    setDepartment("");
  }

  function handleFindAppointment() {
    if (!facility || !department) return;

    const params = new URLSearchParams({
      facility,
      department,
    });

    if (isEditingFromReview) {
      params.set("returnTo", "review");
    }

    router.push(
      `/bookings/doctors?${params.toString()}`
    );
  }

  // ==========================================================
  // HERO
  // ==========================================================

  return (
    <section className="relative isolate min-h-[780px] overflow-hidden bg-[#343434] lg:min-h-[850px]">
      {/* FULL BACKGROUND IMAGE */}
      <img
        src="/images/home/landing-hero.jpg"
        alt="Healthcare professional consulting with a family"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />

      {/* VERY LIGHT CONTRAST LAYER.
          This is transparent dark shading,
          not the previous white overlay. */}
      <div className="absolute inset-0 -z-10 bg-black/20" />

      <div className="site-frame relative z-10 flex min-h-[780px] flex-col justify-between pb-12 pt-[145px] sm:pt-[155px] lg:min-h-[850px] lg:pb-16 lg:pt-[160px]">
        {/* HERO CONTENT */}
        <div className="w-full max-w-[1020px]">
          {/* INTRO */}
          <p className="text-[16px] font-semibold text-[#0cad4a] drop-shadow-[0_1px_3px_rgba(255,255,255,0.3)] sm:text-[21px]">
            Complete Healthcare. One Platform
          </p>

          {/* MAIN HEADING */}
          <h1 className="mt-6 max-w-[820px] text-[42px] font-bold leading-[1.13] tracking-[-1px] text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)] sm:text-[54px] lg:text-[61px]">
            Book Healthcare
            <span className="block">
              Appointment With Ease
            </span>
          </h1>

          {/* DESCRIPTION */}
          <p className="mt-6 max-w-[850px] text-[16px] leading-[1.45] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] sm:text-[22px]">
            Book appointments with trusted doctors,
            specialists and healthcare facilities-
            all in one place. Quality care, when and
            where you need it.
          </p>

          {/* =============================================
              SEARCH PANEL
          ============================================== */}
          <div className="mt-10 w-full max-w-[970px] rounded-[7px] bg-[#444]/80 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.16)] backdrop-blur-[3px]">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
              {/* FACILITY */}
              <div className="relative flex min-h-[66px] min-w-0 flex-1 items-center gap-3 rounded-[7px] border border-white/45 px-3">
                <MapPin
                  className="size-6 shrink-0 text-[#0cad4a]"
                  aria-hidden="true"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-white sm:text-[17px]">
                    {selectedFacility?.name ||
                      "Select a Facility"}
                  </p>

                  <p className="mt-0.5 text-[12px] text-white/85 sm:text-[14px]">
                    {selectedFacility
                      ? "Our current partner"
                      : "Choose healthcare facility"}
                  </p>
                </div>

                <ChevronDown
                  className="size-4 shrink-0 text-white"
                  aria-hidden="true"
                />

                {/* Accessible native dropdown
                    covers the visual field. */}
                <select
                  aria-label="Select Facility"
                  value={facility}
                  onChange={handleFacilityChange}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                >
                  <option value="">
                    Select Facility
                  </option>

                  {MOCK_FACILITIES.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* DEPARTMENT */}
              <div className="relative flex min-h-[66px] min-w-0 flex-1 items-center gap-3 rounded-[7px] border border-white/45 px-3">
                <Stethoscope
                  className="size-6 shrink-0 text-white"
                  aria-hidden="true"
                />

                <select
                  aria-label="Select Department"
                  value={department}
                  onChange={(event) =>
                    setDepartment(event.target.value)
                  }
                  disabled={!facility}
                  className="h-[64px] min-w-0 flex-1 cursor-pointer appearance-none bg-transparent text-[15px] font-medium text-white outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-[17px] [&_option]:text-black"
                >
                  <option value="">
                    Select a Department
                  </option>

                  {availableDepartments.map(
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

                <ChevronDown
                  className="pointer-events-none size-4 shrink-0 text-white"
                  aria-hidden="true"
                />
              </div>

              {/* SEARCH BUTTON */}
              <button
                type="button"
                onClick={handleFindAppointment}
                disabled={
                  !facility ||
                  !department ||
                  !ready
                }
                className="inline-flex min-h-[66px] shrink-0 items-center justify-center gap-4 rounded-[8px] bg-[#0cad4a] px-7 text-[18px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Search
                <ArrowRight className="size-6" />
              </button>
            </div>
          </div>
        </div>

        {/* =============================================
            BENEFITS
        ============================================== */}
        <div className="mt-20 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-4 lg:mt-24">
          {BENEFITS.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={`flex items-center gap-4 ${
                  index !== 0
                    ? "sm:border-l sm:border-white/70 sm:pl-7"
                    : ""
                }`}
              >
                <Icon
                  className="size-6 shrink-0 text-[#0cad4a] sm:size-7"
                  strokeWidth={2.4}
                  aria-hidden="true"
                />

                <div className="text-[15px] leading-[1.3] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)] sm:text-[18px]">
                  <p>{item.title}</p>

                  {item.subtitle && (
                    <p>{item.subtitle}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function Hero() {
  return (
    <Suspense
      fallback={
        <section className="min-h-[780px] bg-[#343434]" />
      }
    >
      <HeroContent />
    </Suspense>
  );
}
