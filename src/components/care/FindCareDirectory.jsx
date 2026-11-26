"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  Baby,
  Bone,
  Brain,
  CalendarCheck2,
  Check,
  HeartPulse,
  ShieldPlus,
  Stethoscope,
  UserRound,
} from "lucide-react";

import {
  MOCK_DEPARTMENTS,
  MOCK_FACILITIES,
  MOCK_PROVIDERS,
} from "@/lib/mock-data";

import { useMockDirectory } from "@/lib/provider-store";

const FACILITY_ID = "royal-medical-centre";

// Preserve the original eight Figma service categories.
const BASE_CARDS = [
  {
    id: "general-medicine",
    name: "General medicine",
    icon: Stethoscope,
    background: "#e0e5ff",
    iconColor: "#5558cb",
  },
  {
    id: "neurology",
    name: "Neurology",
    icon: Brain,
    background: "#e4f7af",
    iconColor: "#789c20",
  },
  {
    id: "gynecology",
    name: "Gynecology",
    icon: CalendarCheck2,
    background: "#ffd9dc",
    iconColor: "#dc6d76",
  },
  {
    id: "cardiology",
    name: "Cardiology",
    icon: HeartPulse,
    background: "#ead1ff",
    iconColor: "#9453c6",
  },
  {
    id: "dental-care",
    name: "Dental care",
    icon: ShieldPlus,
    background: "#c8f1fc",
    iconColor: "#369bb7",
  },
  {
    id: "dermatology",
    name: "Dermatology",
    icon: UserRound,
    background: "#ffe0ac",
    iconColor: "#be812f",
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
    icon: Baby,
    background: "#cef5e5",
    iconColor: "#36a879",
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
    icon: Bone,
    background: "#fff7a5",
    iconColor: "#ae982a",
  },
];

const ALIASES = {
  generalpractice: "generalmedicine",
  generalpractitioner: "generalmedicine",
  cardiologist: "cardiology",
  pediatrician: "pediatrics",
  paediatrician: "pediatrics",
  paediatrics: "pediatrics",
  gynecologist: "gynecology",
  gynaecologist: "gynecology",
  gynaecology: "gynecology",
  dermatologist: "dermatology",
  orthopedicspecialist: "orthopedics",
  neurologist: "neurology",
  dental: "dentalcare",
};

function categoryKey(value) {
  const key = String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  return ALIASES[key] || key;
}

function isActive(record) {
  return (
    String(record?.status || "")
      .trim()
      .toLowerCase() === "active"
  );
}

function isVisibleDoctor(record) {
  return (
    String(record?.status || "Active")
      .trim()
      .toLowerCase() === "active"
  );
}

function serviceCategory(service) {
  return String(service?.category || service?.name || "").trim();
}

// Use the same public, no-cache endpoint as the patient services integration.
// Never fall back to mock services after a failed request.
function useLiveServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/public/services", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok || result?.success !== true || !Array.isArray(result.data)) {
          throw new Error(result?.error || "Unable to load services.");
        }

        if (!controller.signal.aborted) {
          setServices(result.data.filter((service) => service?.id && isActive(service)));
          setError("");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setServices([]);
          setError(err?.message || "Unable to load services.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return { services, loading, error };
}

function providerMatchesCategory(provider, category) {
  const wanted = categoryKey(category);

  const values = [
    provider.specialty,
    provider.speciality,
    provider.departmentId,

    ...(Array.isArray(provider.serviceCategories)
      ? provider.serviceCategories
      : []),

    ...(Array.isArray(provider.services)
      ? provider.services.map(
          (service) => service?.category
        )
      : []),
  ];

  return values.some(
    (value) => categoryKey(value) === wanted
  );
}

function getCurrentServices(provider, serviceMap) {
  if (!Array.isArray(provider.services)) return [];

  return provider.services
    .map((assigned) => {
      // Old string-only services cannot be verified against the backend.
      if (!assigned || typeof assigned !== "object") return null;

      const serviceId = String(assigned.id || assigned.serviceId || "");
      const current = serviceMap.get(serviceId);
      if (!current || !isActive(current)) return null;

      // Don't display a service assigned to another real provider.
      if (
        current.provider_id &&
        String(current.provider_id) !== String(provider.id)
      ) {
        return null;
      }

      return {
        ...assigned,
        id: current.id,
        name: current.name,
        category: current.category || assigned.category,
        status: current.status,
      };
    })
    .filter(Boolean);
}

function Initials({ name }) {
  const initials = String(name || "")
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <span className="text-[23px] font-bold text-[#358465]">
      {initials || "DR"}
    </span>
  );
}

// ============================================================
// SERVICE CARD
// ============================================================

function ServiceCard({ service, href }) {
  const Icon = service.icon || Stethoscope;

  const content = (
    <>
      <div
        className="mx-auto flex size-[44px] items-center justify-center rounded-full border border-black/5"
        style={{
          backgroundColor: service.background,
          color: service.iconColor,
        }}
      >
        <Icon
          className="size-[23px]"
          strokeWidth={1.7}
        />
      </div>

      <span className="mt-3 block text-center text-[12px] font-semibold leading-[15px] text-[#333] sm:text-[13px]">
        {service.name}
      </span>
    </>
  );

  const classes =
    "flex min-h-[106px] flex-col items-center justify-center rounded-[10px] border border-[#d5d5d5] bg-white px-2 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition";

  if (!href) {
    return (
      <div
        className={classes}
        title={`${service.name} is not yet available for browsing`}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`Find ${service.name} doctors`}
      className={`${classes} hover:-translate-y-0.5 hover:border-[#0cad4a] hover:shadow-md`}
    >
      {content}
    </Link>
  );
}

// ============================================================
// SPECIALIST CARD
// ============================================================

function SpecialistCard({ provider, facilityName }) {
  const serviceNames = (
    Array.isArray(provider.services)
      ? provider.services
      : []
  )
    .map((service) =>
      typeof service === "string"
        ? service
        : service?.name
    )
    .filter(Boolean)
    .slice(0, 2);

  return (
    <article className="flex min-h-[132px] items-center gap-3 overflow-hidden rounded-[13px] border border-[#bcd8ca] bg-[#e9fff4] p-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)] transition hover:border-[#0cad4a] hover:shadow-md sm:gap-4">
      <div className="flex size-[96px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#d5eee1] bg-[#ecfff5] sm:size-[105px]">
        {provider.image ? (
          <img
            src={provider.image}
            alt={provider.name}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <Initials name={provider.name} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] font-bold leading-5 text-[#191919] sm:text-[16px]">
          {provider.name}
        </h3>

        <p className="mt-2 text-[12px] leading-4 text-[#777] sm:text-[13px]">
          {provider.specialty ||
            provider.speciality ||
            "Healthcare Provider"}
        </p>

        <p className="mt-2 text-[12px] leading-4 text-[#777] sm:text-[13px]">
          {facilityName ||
            provider.location ||
            "Location not specified"}
        </p>

        {serviceNames.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {serviceNames.map((name, index) => (
              <span
                key={`${name}-${index}`}
                className="inline-flex items-center gap-1 rounded-md bg-white/75 px-2 py-1 text-[10px] text-[#278a57]"
              >
                <Check className="size-3" />
                {name}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

// ============================================================
// FIND CARE â€” LIVE DIRECTORY
// ============================================================

export default function FindCareDirectory() {
  const { items, overrides } = useMockDirectory();
  const {
    services: activeServices,
    loading: servicesLoading,
    error: servicesError,
  } = useLiveServices();

  const serviceMap = useMemo(
    () =>
      new Map(
        activeServices.map((service) => [
          String(service.id),
          service,
        ])
      ),
    [activeServices]
  );

  // ==========================================================
  // COMBINE DEFAULT AND ADMIN-CREATED DOCTORS
  // ==========================================================

  const doctors = useMemo(() => {
    const directory = new Map();

    // Original Figma doctors for Royal Medical Centre.
    MOCK_PROVIDERS
      .filter(
        (provider) =>
          provider.facilityId === FACILITY_ID &&
          !String(provider.id).startsWith("provider-")
      )
      .forEach((provider) => {
        const updated = {
          ...provider,
          ...(overrides[provider.id] || {}),
        };

        if (!isVisibleDoctor(updated)) return;

        directory.set(updated.id, {
          ...updated,
          services: getCurrentServices(
            updated,
            serviceMap
          ),
        });
      });

    // Doctors added by administrators.
    items
      .filter(
        (item) =>
          item.type !== "Facility" &&
          item.facility !== true &&
          isVisibleDoctor(item)
      )
      .forEach((provider) => {
        directory.set(provider.id, {
          ...provider,
          services: getCurrentServices(
            provider,
            serviceMap
          ),
        });
      });

    return [...directory.values()];
  }, [items, overrides, serviceMap]);

  const royalDoctors = doctors.filter(
    (provider) =>
      provider.facilityId === FACILITY_ID
  );

  const otherDoctors = doctors.filter(
    (provider) =>
      provider.facilityId !== FACILITY_ID
  );

  // ==========================================================
  // ADD NEW ACTIVE SERVICE CATEGORIES TO THE FIGMA CARDS
  // ==========================================================

  const serviceCards = useMemo(() => {
    const availableCategories = new Map();

    for (const service of activeServices) {
      const category = serviceCategory(service);
      const key = categoryKey(category);
      if (key && !availableCategories.has(key)) {
        availableCategories.set(key, category);
      }
    }

    // Preserve the original Figma appearance, but only for categories
    // represented by an active service in the real backend.
    const result = BASE_CARDS.filter((card) =>
      availableCategories.has(categoryKey(card.name))
    );

    const existing = new Set(result.map((card) => categoryKey(card.name)));

    for (const [key, name] of availableCategories) {
      if (existing.has(key)) continue;
      existing.add(key);
      result.push({
        id: key,
        name,
        icon: Stethoscope,
        background: "#e5f8ed",
        iconColor: "#0cad4a",
      });
    }

    return result;
  }, [activeServices]);

  // ==========================================================
  // FACILITY LOOKUP
  // ==========================================================

  function getFacilityName(provider) {
    if (provider.facilityName) {
      return provider.facilityName;
    }

    const facility = [
      ...MOCK_FACILITIES,
      ...items.filter(
        (item) => item.type === "Facility"
      ),
    ].find(
      (item) => item.id === provider.facilityId
    );

    return facility?.name || provider.location || "";
  }

  const doctorGrid =
    "mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-8";

  return (
    <>
      {/* ======================================================
          AVAILABLE SERVICES
      ====================================================== */}

      <section
        id="available-services"
        className="site-frame scroll-mt-[110px] pb-8 sm:pb-9"
      >
        <p className="mb-3 text-[13px] font-semibold uppercase text-[#0cad4a]">
          Available Services
        </p>

        {servicesError && (
          <p role="alert" className="mb-3 text-[13px] text-red-600">
            Services are temporarily unavailable. Please refresh the page.
          </p>
        )}

        {servicesLoading && (
          <p className="mb-3 text-[13px] text-[#777]">Loading available services...</p>
        )}

        {!servicesLoading && !servicesError && serviceCards.length === 0 && (
          <p className="mb-3 text-[13px] text-[#777]">No services are currently available.</p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {serviceCards.map((service) => {
            const matchingDoctors = doctors.filter(
              (doctor) =>
                providerMatchesCategory(
                  doctor,
                  service.name
                )
            );

            const hasActiveService =
              activeServices.some(
                (item) =>
                  categoryKey(serviceCategory(item)) ===
                  categoryKey(service.name)
              );

            const department = MOCK_DEPARTMENTS.find(
              (item) =>
                categoryKey(item.id) ===
                  categoryKey(service.id) ||
                categoryKey(item.name) ===
                  categoryKey(service.name)
            );

            let href = null;

            if (
              matchingDoctors.length > 0 &&
              hasActiveService &&
              department
            ) {
              const params = new URLSearchParams();

              params.set("department", department.id);

              const allAtRoyal =
                matchingDoctors.every(
                  (doctor) =>
                    doctor.facilityId === FACILITY_ID
                );

              if (allAtRoyal) {
                params.set("facility", FACILITY_ID);
              }

              href = `/bookings/doctors?${params.toString()}`;
            }

            return (
              <ServiceCard
                key={service.id}
                service={service}
                href={href}
              />
            );
          })}
        </div>
      </section>

      {/* ======================================================
          SPECIALISTS
      ====================================================== */}

      <section
        id="specialists"
        className="site-frame scroll-mt-[110px] pb-10 sm:pb-12"
      >
        <p className="text-[13px] font-semibold uppercase text-[#0cad4a]">
          Our Specialist
        </p>

        <h2 className="mt-2 text-[29px] font-bold leading-tight text-[#111] sm:text-[34px]">
          Meet Our Specialist
        </h2>

        <p className="mt-2 max-w-[530px] text-[14px] leading-[1.5] text-[#737373] sm:text-[15px]">
          Get care from our team of experienced and
          trusted specialists across various fields
          of medicine.
        </p>

        {royalDoctors.length > 0 && (
          <div className={doctorGrid}>
            {royalDoctors.map((doctor) => (
              <SpecialistCard
                key={doctor.id}
                provider={doctor}
                facilityName={getFacilityName(doctor)}
              />
            ))}
          </div>
        )}

        {otherDoctors.length > 0 && (
          <div className="mt-10">
            <h3 className="text-[22px] font-bold text-[#222]">
              More Healthcare Providers on Pinnor
            </h3>

            <p className="mt-1 text-[14px] text-[#777]">
              Explore additional healthcare providers
              added to the platform.
            </p>

            <div className={doctorGrid}>
              {otherDoctors.map((doctor) => (
                <SpecialistCard
                  key={doctor.id}
                  provider={doctor}
                  facilityName={getFacilityName(doctor)}
                />
              ))}
            </div>
          </div>
        )}

        {doctors.length === 0 && (
          <div className="mt-6 rounded-[12px] border border-[#dce8e0] bg-[#f6faf7] px-5 py-10 text-center">
            <p className="text-[15px] text-[#666]">
              No specialist profiles are currently available.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
