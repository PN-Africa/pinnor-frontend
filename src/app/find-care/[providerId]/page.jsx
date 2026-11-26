import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  FileText,
  Heart,
  Languages,
  MapPin,
  Share2,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import ServiceList from "@/components/services/ServiceList";
import Footer from "@/components/layout/Footer";
import { MOCK_PROVIDERS } from "@/lib/mock-providers";

export default async function ProviderDetailsPage({ params }) {
  const { providerId } = await params;

  const provider = MOCK_PROVIDERS.find(
    (item) => item.id === providerId,
  );

  if (!provider) {
    notFound();
  }

  return (
    <>
      <main className="bg-white pt-[90px]">
        <div className="site-frame pb-16 pt-8 sm:pt-10">
          {/* Provider header */}
          <section className="rounded-[14px] border border-[#cfe0d6] bg-[#d7f5df] p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-5 lg:flex-row">
              {/* Provider image */}
              <div className="h-[200px] w-full shrink-0 overflow-hidden rounded-[10px] bg-white sm:h-[215px] lg:w-[200px]">
                <img
                  src={provider.image}
                  alt={provider.name}
                  className="h-full w-full object-cover object-center"
                />
              </div>

              {/* Provider content */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h1 className="text-[24px] font-bold text-black sm:text-[28px]">
                      {provider.name}
                    </h1>

                    <p className="mt-1 text-[17px] text-[#666]">
                      {provider.specialty}
                    </p>

                    <p className="mt-2 text-[16px] font-medium text-[#0cad4a]">
                      {provider.availability}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Save provider"
                      className="flex size-10 items-center justify-center rounded-full text-black transition hover:bg-white/60"
                    >
                      <Heart className="size-6" />
                    </button>

                    <button
                      type="button"
                      className="flex h-10 items-center gap-2 rounded-lg border border-[#b9c8be] bg-white px-4 text-[15px] text-[#555]"
                    >
                      <Share2 className="size-5" />
                      Share
                    </button>
                  </div>
                </div>

                {/* Provider facts */}
                <div className="mt-auto grid gap-5 pt-5 sm:grid-cols-3">
                  <div className="flex gap-3 sm:border-r sm:border-[#9fc7ad] sm:pr-5">
                    <MapPin className="mt-1 size-5 shrink-0 text-black" />

                    <div>
                      <p className="font-semibold text-[#626262]">
                        {provider.facility}
                      </p>

                      <p className="text-[15px] text-[#777]">
                        {provider.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 sm:border-r sm:border-[#9fc7ad] sm:pr-5">
                    <FileText className="mt-1 size-5 shrink-0 text-black" />

                    <div>
                      <p className="font-semibold text-[#626262]">
                        {provider.experience}
                      </p>

                      <p className="text-[15px] text-[#777]">
                        Experience
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <ShieldCheck className="mt-1 size-5 shrink-0 text-black" />

                    <div>
                      <p className="font-semibold text-[#626262]">
                        Verified Professional
                      </p>

                      <p className="text-[15px] text-[#777]">
                        License No: {provider.licenseNumber}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Tabs */}
          <div className="mt-7 border-b border-[#cfcfcf]">
            <div className="flex gap-16 px-5">
              <button
                type="button"
                className="border-b-2 border-[#0cad4a] pb-2 text-[16px] font-semibold text-[#0cad4a]"
              >
                About
              </button>

              <button
                type="button"
                className="pb-2 text-[16px] text-[#666]"
              >
                Services
              </button>
            </div>
          </div>

          {/* About card */}
          <section className="mt-5 rounded-[20px] border border-[#cfcfcf] bg-white px-7 py-7">
            <p className="max-w-[520px] text-[16px] leading-[1.35] text-[#6d6d6d]">
              {provider.about}
            </p>

            <div className="mt-8 grid gap-6 lg:grid-cols-3 lg:gap-16">
              <div className="rounded-lg border border-[#d8d8d8] px-6 py-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <Stethoscope className="mt-1 size-6 shrink-0 text-[#0cad4a]" />

                  <div>
                    <p className="font-semibold text-[#666]">
                      Specialty
                    </p>

                    <p className="mt-1 text-[15px] text-[#777]">
                      {provider.specialty}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#d8d8d8] px-6 py-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <Languages className="mt-1 size-6 shrink-0 text-[#0cad4a]" />

                  <div>
                    <p className="font-semibold text-[#666]">
                      Languages
                    </p>

                    <p className="mt-1 text-[15px] text-[#777]">
                      {provider.languages.join(", ")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#d8d8d8] px-6 py-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-1 size-6 shrink-0 text-[#0cad4a]" />

                  <div>
                    <p className="font-semibold text-[#666]">
                      Working hours
                    </p>

                    <p className="mt-1 text-[15px] leading-6 text-[#777]">
                      {provider.workingHours?.map((item) => (
                        <span
                          key={item}
                          className="block"
                        >
                          {item}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Services */}
          {!!provider.services?.length && (
            <section className="mt-6">
              <ServiceList services={provider.services} />
            </section>
          )}

          {/* Bottom controls */}
          <div className="mt-6 grid gap-7 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <Link
                href="/find-care"
                className="inline-flex min-h-[50px] w-full max-w-[300px] items-center justify-center gap-3 rounded-[18px] border border-[#0cad4a] px-6 text-[16px] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3]"
              >
                <ArrowLeft className="size-5" />
                Back to Search
              </Link>
            </div>

            <div className="lg:justify-self-center">
              <h2 className="text-[22px] font-bold text-black">
                Book an Appointment
              </h2>

              <p className="mt-1 max-w-[350px] text-[16px] leading-5 text-[#777]">
                Choose a convenient date and time to see{" "}
                {provider.name}
              </p>

              <Link
                href={`/bookings/${provider.id}/select-date-time`}
                className="mt-4 inline-flex min-h-[48px] items-center gap-3 rounded-[18px] bg-[#0cad4a] px-6 text-[16px] font-semibold text-white transition hover:bg-[#099a42]"
              >
                <CalendarDays className="size-5" />
                Book Appointment
                <ArrowRight className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
