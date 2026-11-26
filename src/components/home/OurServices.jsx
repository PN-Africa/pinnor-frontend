import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Bone,
  ChevronRight,
  HeartPulse,
  ShieldPlus,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const SERVICES = [
  {
    icon: Stethoscope,
    title: "General medicine",
    description: "Routine check-ups & consultations",
    iconBg: "bg-[#d9dcff]",
    iconColor: "text-[#1d2fd0]",
  },
  {
    icon: Baby,
    title: "Pediatrics",
    description: "Child healthcare & wellness",
    iconBg: "bg-[#d8f6e2]",
    iconColor: "text-[#0cad4a]",
  },
  {
    icon: HeartPulse,
    title: "Cardiology",
    description: "Heart health & heart check-ups",
    iconBg: "bg-[#ead0ff]",
    iconColor: "text-[#7b2cbf]",
  },
  {
    icon: ShieldPlus,
    title: "Gyneacology",
    description: "Women’s health & reproductive care",
    iconBg: "bg-[#ffd6d3]",
    iconColor: "text-[#ff496c]",
  },
  {
    icon: Sparkles,
    title: "Dermatology",
    description: "Skin, hair & nail care",
    iconBg: "bg-[#ffe0ad]",
    iconColor: "text-[#c47a00]",
  },
  {
    icon: Bone,
    title: "Orthopedics",
    description: "Bones, joints, muscles & nerves",
    iconBg: "bg-[#f6c9e7]",
    iconColor: "text-[#b51763]",
  },
];

export default function OurServices() {
  return (
    <section className="bg-[#a8edc0] py-14 sm:py-16 lg:py-20">
      <div className="site-frame">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.6fr] lg:items-center xl:gap-14">
          {/* Left content */}
          <div className="max-w-[440px]">
            <span className="inline-flex rounded-full border border-[#b3ddc0] bg-white px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0cad4a] shadow-sm">
              Our Services
            </span>

            <h2 className="mt-6 text-[36px] font-bold leading-[1.12] tracking-[-0.5px] text-black sm:text-[42px]">
              Find the Right Care
              <span className="block">for Your Needs</span>
            </h2>

            <p className="mt-5 max-w-[420px] text-[16px] leading-6 text-[#626262] sm:text-[17px]">
              From general check-ups to specialized care, Pinnor connects you
              with the right healthcare providers and services.
            </p>

            <Link
              href="/find-care"
              className="mt-8 inline-flex min-h-[52px] items-center gap-4 rounded-full border border-[#5c9f72] px-7 text-[16px] font-semibold text-black transition hover:bg-white/30"
            >
              View All Specialists
              <ArrowRight
                className="size-5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Service cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => {
              const Icon = service.icon;

              return (
                <Link
                  key={service.title}
                  href="/find-care"
                  className="group relative flex min-h-[188px] flex-col rounded-[22px] bg-white p-5 shadow-[0_3px_10px_rgba(0,0,0,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div
                    className={`flex size-[52px] items-center justify-center rounded-full ${service.iconBg}`}
                  >
                    <Icon
                      className={`size-6 ${service.iconColor}`}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-5 pr-8">
                    <h3 className="text-[17px] font-semibold text-[#333]">
                      {service.title}
                    </h3>

                    <p className="mt-2 max-w-[210px] text-[15px] leading-5 text-[#6d6d6d]">
                      {service.description}
                    </p>
                  </div>

                  <ChevronRight
                    className="absolute bottom-6 right-5 size-5 text-[#707070] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#0cad4a]"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
