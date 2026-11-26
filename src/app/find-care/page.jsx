
import Link from "next/link";

import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Building2,
  CalendarCheck2,
  Clock3,
  HeartPulse,
  Hospital,
  MapPin,
  Microscope,
  ShieldPlus,
  Stethoscope,
  UserRound,
  UserRoundCheck,
} from "lucide-react";

import Footer from "@/components/layout/Footer";
import ScrollToHash from "@/components/common/ScrollToHash";
import FindCareDirectory from "@/components/care/FindCareDirectory";
import LiveProvidersSection from "@/components/care/LiveProvidersSection";

import {
  MOCK_FACILITIES,
  MOCK_DEPARTMENTS,
  MOCK_PROVIDERS,
} from "@/lib/mock-data";

export const metadata = {
  title: "Find Care | Pinnor",
  description:
    "Explore Royal Medical Centre, healthcare services and specialist providers on Pinnor.",
};

const FACILITY_ID = "royal-medical-centre";

const FACILITY_FEATURES = [
  {
    icon: UserRoundCheck,
    title: "Experienced",
    subtitle: "Specialists",
  },
  {
    icon: Building2,
    title: "Modern",
    subtitle: "Facilities",
  },
  {
    icon: Microscope,
    title: "Advanced",
    subtitle: "Diagnostics",
  },
  {
    icon: HeartPulse,
    title: "Patient-",
    subtitle: "Centered care",
  },
];

const SERVICE_CARDS = [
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

function ServiceCard({
  service,
  available,
}) {
  const Icon = service.icon;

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

  if (!available) {
    return (
      <div
        className={classes}
        title={`${service.name} appointment booking is not yet listed`}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/bookings/doctors?facility=${encodeURIComponent(
        FACILITY_ID
      )}&department=${encodeURIComponent(service.id)}`}
      aria-label={`Find ${service.name} doctors`}
      className={`${classes} hover:-translate-y-0.5 hover:border-[#0cad4a] hover:shadow-md`}
    >
      {content}
    </Link>
  );
}

function SpecialistCard({ provider, facility }) {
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
          {provider.specialty}
        </p>

        <p className="mt-2 text-[12px] leading-4 text-[#777] sm:text-[13px]">
          {provider.location ||
            facility?.location ||
            "Victoria Island, Lagos"}
        </p>
      </div>
    </article>
  );
}

export default function FindCarePage() {
  const facility = MOCK_FACILITIES.find(
    (item) => item.id === FACILITY_ID
  );

  const doctors = MOCK_PROVIDERS.filter(
    (provider) => provider.facilityId === FACILITY_ID
  );

  const availableDepartmentIds = new Set(
    doctors.map((provider) => provider.departmentId)
  );

  const departments = new Set(
    MOCK_DEPARTMENTS.map((department) => department.id)
  );

  return (
    <>
      <ScrollToHash />

      <main className="bg-white pt-[90px]">
        {/* HERO */}
        <section
          id="royal-medical-centre"
          className="site-frame scroll-mt-[110px] pb-8 pt-7 sm:pb-9 sm:pt-10"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div>
              <p className="text-[15px] font-medium tracking-[0.01em] text-[#0cad4a]">
                Better Care. A Healthier You
              </p>

              <h1 className="mt-4 max-w-[650px] text-[34px] font-bold leading-[1.12] tracking-[-0.8px] text-[#111] sm:text-[42px] lg:text-[44px]">
                Find the right healthcare
                <span className="block">
                  provider for{" "}
                  <span className="text-[#0cad4a]">
                    your needs
                  </span>
                </span>
              </h1>

              <p className="mt-4 max-w-[630px] text-[15px] leading-[1.5] text-[#333] sm:text-[16px]">
                Royal Medical Centre is a modern, patient-focused
                hospital providing comprehensive medical care with
                state-of-the-art facilities and a team of experienced
                professionals.
              </p>
            </div>

            <div className="overflow-hidden rounded-[10px] bg-[#edf4f0]">
              <img
                src="/images/find-care/facility-hero.jpg"
                alt="Royal Medical Centre hospital building"
                className="h-[215px] w-full object-cover object-center sm:h-[260px] lg:h-[250px]"
              />
            </div>
          </div>
        </section>

        {/* HOSPITAL INFORMATION */}
        <section className="site-frame pb-9 sm:pb-10">
          <div className="grid overflow-hidden rounded-[10px] border border-[#dedede] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.025)] sm:grid-cols-3">
            <div className="flex items-center justify-center gap-4 border-b border-[#dedede] px-5 py-6 sm:border-b-0 sm:border-r lg:px-8">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f9d7d7] text-[#dc625e]">
                <Hospital className="size-5" />
              </div>

              <div>
                <p className="text-[13px] font-medium text-[#777]">
                  Modern Facility
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 border-b border-[#dedede] px-5 py-6 sm:border-b-0 sm:border-r lg:px-8">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d9f7e4] text-[#0cad4a]">
                <Clock3 className="size-5" />
              </div>

              <div>
                <p className="text-[13px] text-[#777]">
                  Operating Hours
                </p>

                <p className="mt-1 text-[13px] font-medium leading-5 text-[#333]">
                  24/7 (All Departments)
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 px-5 py-6 lg:px-8">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#fce3ba] text-[#c88d33]">
                <MapPin className="size-5" />
              </div>

              <div>
                <p className="text-[13px] text-[#777]">
                  Location
                </p>

                <p className="mt-1 text-[13px] font-medium leading-5 text-[#333]">
                  {facility?.location || "Victoria Island, Lagos"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* OUR SERVICES */}
        <section
          id="our-services"
          className="site-frame scroll-mt-[110px] pb-8 sm:pb-10"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <div>
              <p className="text-[13px] font-semibold uppercase text-[#0cad4a]">
                Our Services
              </p>

              <h2 className="mt-1.5 text-[29px] font-bold leading-tight text-[#111] sm:text-[34px]">
                Your Health, Our Priority
              </h2>

              <p className="mt-2 max-w-[560px] text-[14px] leading-[1.5] text-[#6a6a6a] sm:text-[15px]">
                At Royal Medical Centre, we are committed to delivering
                high-quality, compassionate care to individuals and
                families.
              </p>

              <p className="mt-1 max-w-[560px] text-[14px] leading-[1.5] text-[#6a6a6a] sm:text-[15px]">
                Our hospital is equipped with state-of-the-art
                technology, modern facilities and a team of highly
                qualified healthcare professionals across multiple
                specialties.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {FACILITY_FEATURES.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <div
                      key={feature.title}
                      className="min-h-[108px] rounded-[10px] border border-[#d9e4dd] bg-[#f2f8f4] p-3 shadow-[inset_0_2px_4px_rgba(0,0,0,0.09)]"
                    >
                      <div className="flex size-[35px] items-center justify-center rounded-full bg-[#d8f6e2] text-[#0cad4a]">
                        <Icon
                          className="size-[18px]"
                          strokeWidth={1.6}
                        />
                      </div>

                      <p className="mt-3 text-[12px] leading-[1.3] text-[#686868]">
                        {feature.title}
                        <span className="block">
                          {feature.subtitle}
                        </span>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="overflow-hidden bg-[#edf2ef]">
              <img
                src="/images/find-care/facility-interior.jpg"
                alt="Royal Medical Centre reception and waiting area"
                className="h-[290px] w-full object-cover object-center sm:h-[360px] lg:h-[350px]"
              />
            </div>
          </div>
        </section>

        <FindCareDirectory />

        {/* LIVE BACKEND PROVIDERS */}
        <LiveProvidersSection />

        {/* SUPPORT */}
        <section className="site-frame pb-12 sm:pb-16">
          <div className="flex flex-col gap-5 rounded-[12px] border border-[#dedede] bg-white px-6 py-7 shadow-[0_2px_4px_rgba(0,0,0,0.02)] sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div>
              <h2 className="text-[23px] font-bold leading-tight text-[#111] sm:text-[27px]">
                Need help finding the right specialist?
              </h2>

              <p className="mt-1 text-[14px] leading-6 text-[#707070]">
                Our support team is available to guide you in
                booking the best care.
              </p>
            </div>

            <Link
              href="/contact"
              className="inline-flex min-h-[43px] w-fit shrink-0 items-center justify-center gap-3 rounded-full border border-[#88d5a4] px-5 text-[14px] font-semibold text-[#0cad4a] transition hover:bg-[#0cad4a] hover:text-white"
            >
              Contact Support
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
