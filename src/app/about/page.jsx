
import Link from "next/link";

import {
  ArrowRight,
  Heart,
  ShieldCheck,
  Lightbulb,
  Accessibility,
  Target,
  Eye,
} from "lucide-react";

import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "About Us | Pinnor",
  description:
    "Learn about Pinnor, our mission, values, and our healthcare partner Royal Medical Centre.",
};

const VALUES = [
  {
    title: "Patient-Centered",
    description:
      "Your health and well-being are our top priority.",
    icon: Heart,
    background: "#d7d5ff",
    color: "#2636af",
  },
  {
    title: "Trust & Safety",
    description:
      "We partner with verified and reputable healthcare providers.",
    icon: ShieldCheck,
    background: "#d6f5e2",
    color: "#0cad4a",
  },
  {
    title: "Innovation",
    description:
      "We use technology to make healthcare simpler and smarter.",
    icon: Lightbulb,
    background: "#f8c9e7",
    color: "#c0449c",
  },
  {
    title: "Accessibility",
    description:
      "We are committed to making quality healthcare available to all.",
    icon: Accessibility,
    background: "#ffe0b0",
    color: "#c78227",
  },
];

export default function AboutPage() {
  return (
    <>
      <main className="bg-white pt-[90px]">
        {/* ABOUT HERO */}
        <section className="site-frame pt-1 sm:pt-2">
          <div className="grid items-center gap-7 lg:grid-cols-[1.22fr_0.78fr] lg:gap-12">
            <div className="py-7 sm:py-9">
              <p className="text-[15px] font-medium text-[#0cad4a]">
                About Us
              </p>

              <h1 className="mt-5 max-w-[600px] text-[36px] font-bold leading-[1.14] tracking-[-0.8px] text-black sm:text-[43px] lg:text-[46px]">
                Better Access to Quality
                <span className="block">
                  Healthcare
                </span>
              </h1>

              <p className="mt-5 max-w-[650px] text-[15px] leading-[1.45] text-[#252525] sm:text-[16px]">
                At Pinnor, we believe everyone deserves easy
                access to quality healthcare. We are on a
                mission to make booking medical appointments
                simple, fast and stress-free.
              </p>
            </div>

            <div className="overflow-hidden bg-[#edf4f0]">
              <img
                src="/images/about/about-doctor.jpg"
                alt="Healthcare professional at Pinnor"
                className="h-[255px] w-full object-cover object-center sm:h-[300px] lg:h-[285px]"
              />
            </div>
          </div>
        </section>

        {/* OUR STORY + MISSION AND VISION */}
        <section className="site-frame pb-3 pt-3 sm:pt-4">
          <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            {/* Our Story */}
            <div>
              <h2 className="text-[28px] font-semibold leading-tight text-[#3b3b3b] sm:text-[30px]">
                Our Story
              </h2>

              <p className="mt-4 max-w-[540px] text-[15px] leading-[1.38] text-[#696969] sm:text-[16px]">
                Pinnor was created with a simple idea that
                healthcare should be easier to access, not
                harder. We saw the challenges patients face
                with long waiting times, limited information
                and complicated booking processes.
              </p>

              <p className="mt-8 max-w-[540px] text-[15px] leading-[1.38] text-[#696969] sm:text-[16px]">
                We built Pinnor: a modern healthcare appointment
                platform that connects patients with trusted
                healthcare providers, helping communities get
                the care they need, when needed.
              </p>

              <Link
                href="/bookings/doctors"
                className="mt-5 inline-flex min-h-[40px] items-center justify-center gap-4 rounded-full bg-[#0cad4a] px-5 text-[14px] font-semibold text-white transition hover:bg-[#099640]"
              >
                Book Appointment
                <ArrowRight className="size-4" />
              </Link>
            </div>

            {/* Mission and Vision */}
            <div className="rounded-[13px] bg-[#a4ebbe] px-5 py-6 sm:px-6">
              {/* Mission */}
              <div className="flex items-start gap-4">
                <div className="shrink-0 text-[#0cad4a]">
                  <Target
                    className="size-[40px]"
                    strokeWidth={1.8}
                  />
                </div>

                <div>
                  <h2 className="text-[27px] font-semibold leading-tight text-[#3a3a3a] sm:text-[29px]">
                    Our Mission
                  </h2>

                  <p className="mt-2 text-[15px] leading-[1.35] text-[#636d67] sm:text-[16px]">
                    To simplify access to quality healthcare
                    by providing a seamless and reliable
                    appointment booking experience for everyone.
                  </p>
                </div>
              </div>

              {/* Vision */}
              <div className="mt-9 flex items-start gap-4">
                <div className="shrink-0 text-[#0cad4a]">
                  <Eye
                    className="size-[40px]"
                    strokeWidth={1.8}
                  />
                </div>

                <div>
                  <h2 className="text-[27px] font-semibold leading-tight text-[#3a3a3a] sm:text-[29px]">
                    Our Vision
                  </h2>

                  <p className="mt-2 text-[15px] leading-[1.35] text-[#636d67] sm:text-[16px]">
                    A healthier future where quality
                    healthcare is accessible, affordable
                    and within everyone&apos;s reach.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* OUR VALUES */}
        <section className="site-frame pb-5 pt-4 sm:pb-5">
          <h2 className="text-[28px] font-semibold leading-tight text-[#3b3b3b] sm:text-[30px]">
            Our Values
          </h2>

          <p className="mt-1 text-[15px] text-[#696969] sm:text-[16px]">
            These values guide everything we do at Pinnor.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  className="min-h-[146px] rounded-[13px] border border-[#dedede] bg-white p-4 transition hover:border-[#a3d9b7] hover:shadow-sm"
                >
                  <div
                    className="flex size-[42px] items-center justify-center rounded-full border border-black/5"
                    style={{
                      backgroundColor: value.background,
                      color: value.color,
                    }}
                  >
                    <Icon
                      className="size-[23px]"
                      strokeWidth={1.9}
                    />
                  </div>

                  <h3 className="mt-4 text-[15px] font-bold text-[#171717]">
                    {value.title}
                  </h3>

                  <p className="mt-1 text-[13px] leading-[1.3] text-[#686868] sm:text-[14px]">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* ROYAL MEDICAL CENTRE PARTNER */}
        <section className="mt-1 grid w-full lg:grid-cols-[40.5%_59.5%]">
          {/* Partner information */}
          <div className="flex items-center bg-[#a5edc2] px-7 py-12 sm:px-12 lg:min-h-[355px] lg:px-[max(40px,calc((100vw-1200px)/2))]">
            <div className="w-full max-w-[430px]">
              <p className="text-[13px] font-medium uppercase tracking-[0.01em] text-[#168950]">
                Our Partner
              </p>

              <h2 className="mt-4 text-[29px] font-semibold leading-tight text-[#3b3b3b] sm:text-[32px]">
                Royal Medical Centre
              </h2>

              <p className="mt-4 max-w-[390px] text-[14px] leading-[1.4] text-[#65736a] sm:text-[15px]">
                We are proud to partner with Royal Medical
                Centre, a trusted healthcare facility
                committed to providing excellent medical
                services and quality care for your community.
              </p>

              <Link
                href="/find-care#royal-medical-centre"
                className="mt-8 inline-flex min-h-[40px] items-center justify-center gap-4 rounded-full border border-[#4dc980] px-5 text-[14px] font-semibold text-[#0cad4a] transition hover:bg-[#0cad4a] hover:text-white"
              >
                Learn more
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {/* Partner image */}
          <div className="min-h-[240px] overflow-hidden bg-[#edf4f0] sm:min-h-[320px] lg:min-h-[355px]">
            <img
              src="/images/find-care/facility-hero.jpg"
              alt="Royal Medical Centre hospital building"
              className="h-full min-h-[240px] w-full object-cover object-center sm:min-h-[320px] lg:min-h-[355px]"
            />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
