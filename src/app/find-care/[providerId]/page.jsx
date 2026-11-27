import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  FileText,
  Globe,
  Languages,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import ServiceList from "@/components/services/ServiceList";
import Footer from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://backend-pinnor-pn3.onrender.com"
).trim().replace(/\/+$/, "");

async function getPublicRecords(resource) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/${resource}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(60000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true || !Array.isArray(result.data)) {
      return { data: [], error: true };
    }
    return { data: result.data, error: false };
  } catch (error) {
    console.error(`Unable to load public ${resource}:`, error);
    return { data: [], error: true };
  }
}

function active(record) {
  return String(record?.status || "").toLowerCase() === "active";
}

function safeWebsite(value) {
  if (!value || typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function initials(name) {
  return String(name || "Provider")
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "DR";
}

export default async function ProviderDetailsPage({ params }) {
  const { providerId } = await params;
  const [providersResult, servicesResult] = await Promise.all([
    getPublicRecords("providers"),
    getPublicRecords("services"),
  ]);

  if (providersResult.error) {
    return (
      <>
        <main className="bg-white pt-[90px]">
          <div className="site-frame py-16">
            <h1 className="text-[26px] font-bold text-[#222]">Provider information unavailable</h1>
            <p className="mt-3 text-[#666]">We couldn't load the provider's details right now. Please try again.</p>
            <Link href="/find-care" className="mt-6 inline-flex items-center gap-2 font-semibold text-[#0cad4a]">
              <ArrowLeft className="size-4" /> Back to Find Care
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Use the active public directory; never display inactive or mock providers.
  const provider = providersResult.data.find(
    (item) => String(item?.id) === String(providerId) && active(item)
  );
  if (!provider) notFound();

  const providerServices = servicesResult.data.filter((service) => {
    const ownerId = service?.provider_id ?? service?.providerId ?? service?.provider?.id;
    return active(service) && String(ownerId || "") === String(provider.id);
  });
  const address = String(provider.address || "").trim();
  const picture = provider.image_url || provider.image || "";
  const description = provider.description || provider.bio || "";
  const website = safeWebsite(provider.website);
  const latitude = Number(provider.latitude);
  const longitude = Number(provider.longitude);
  const hasCoordinates =
    provider.latitude !== null && provider.latitude !== undefined && provider.latitude !== "" &&
    provider.longitude !== null && provider.longitude !== undefined && provider.longitude !== "" &&
    Number.isFinite(latitude) && Number.isFinite(longitude) &&
    latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
  const mapQuery = hasCoordinates ? `${latitude},${longitude}` : address;
  const mapsUrl = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
    : "";
  const mapEmbedUrl = mapQuery
    ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`
    : "";

  return (
    <>
      <main className="bg-white pt-[90px]">
        <div className="site-frame pb-16 pt-8 sm:pt-10">
          {/* Provider header — original layout, backed by live provider details */}
          <section className="rounded-[14px] border border-[#cfe0d6] bg-[#d7f5df] p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-5 lg:flex-row">
              <div className="flex h-[200px] w-full shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white sm:h-[215px] lg:w-[200px]">
                {picture ? (
                  <img src={picture} alt={provider.name} className="h-full w-full object-cover object-center" />
                ) : (
                  <span className="text-[48px] font-bold text-[#358465]">{initials(provider.name)}</span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div>
                  <h1 className="text-[24px] font-bold text-black sm:text-[28px]">{provider.name}</h1>
                  <p className="mt-1 text-[17px] text-[#666]">{provider.specialty || "Healthcare Provider"}</p>
                  <p className="mt-2 text-[15px] font-medium text-[#0cad4a]">Royal Medical Center</p>
                </div>
                <div className="mt-auto grid gap-5 pt-5 sm:grid-cols-3">
                  <div className="flex gap-3 sm:border-r sm:border-[#9fc7ad] sm:pr-5">
                    <MapPin className="mt-1 size-5 shrink-0 text-black" />
                    <div>
                      <p className="font-semibold text-[#626262]">Location</p>
                      <p className="text-[15px] text-[#777]">{address || "Address not yet provided"}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 sm:border-r sm:border-[#9fc7ad] sm:pr-5">
                    <FileText className="mt-1 size-5 shrink-0 text-black" />
                    <div>
                      <p className="font-semibold text-[#626262]">Services</p>
                      <p className="text-[15px] text-[#777]">
                        {servicesResult.error ? "Temporarily unavailable" : `${providerServices.length} active service(s)`}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <ShieldCheck className="mt-1 size-5 shrink-0 text-black" />
                    <div>
                      <p className="font-semibold text-[#626262]">Provider Status</p>
                      <p className="text-[15px] text-[#777]">Active</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Working section links, styled like the original tabs */}
          <div className="mt-7 border-b border-[#cfcfcf]">
            <div className="flex gap-16 px-5">
              <a href="#about" className="border-b-2 border-[#0cad4a] pb-2 text-[16px] font-semibold text-[#0cad4a]">About</a>
              <a href="#provider-services" className="pb-2 text-[16px] text-[#666]">Services</a>
            </div>
          </div>

          <section id="about" className="mt-5 scroll-mt-[110px] rounded-[20px] border border-[#cfcfcf] bg-white px-7 py-7">
            <p className="max-w-[720px] text-[16px] leading-[1.5] text-[#6d6d6d]">
              {description || "More information about this healthcare provider is not yet available."}
            </p>
            <div className="mt-8 grid gap-6 lg:grid-cols-3 lg:gap-16">
              <div className="rounded-lg border border-[#d8d8d8] px-6 py-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <Stethoscope className="mt-1 size-6 shrink-0 text-[#0cad4a]" />
                  <div>
                    <p className="font-semibold text-[#666]">Specialty</p>
                    <p className="mt-1 text-[15px] text-[#777]">{provider.specialty || "Not specified"}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-[#d8d8d8] px-6 py-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <Languages className="mt-1 size-6 shrink-0 text-[#0cad4a]" />
                  <div>
                    <p className="font-semibold text-[#666]">Languages</p>
                    <p className="mt-1 text-[15px] text-[#777]">
                      {Array.isArray(provider.languages) && provider.languages.length
                        ? provider.languages.join(", ") : "Not specified"}
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-[#d8d8d8] px-6 py-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-1 size-6 shrink-0 text-[#0cad4a]" />
                  <div>
                    <p className="font-semibold text-[#666]">Working hours</p>
                    <p className="mt-1 text-[15px] text-[#777]">Select Book Appointment to view live availability.</p>
                  </div>
                </div>
              </div>
            </div>
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-[#0cad4a] hover:underline">
                <Globe className="size-4" /> Visit provider website
              </a>
            )}
          </section>

          {(address || hasCoordinates) && (
            <section className="mt-6 overflow-hidden rounded-[20px] border border-[#cfcfcf] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
                <div>
                  <h2 className="text-[20px] font-bold text-[#222]">Location</h2>
                  <p className="mt-1 text-[14px] text-[#777]">{address || "View provider location on the map"}</p>
                </div>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0cad4a] hover:underline">
                  <MapPin className="size-4" /> Open in Google Maps
                </a>
              </div>
              <iframe title={`Map showing location for ${provider.name}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[300px] w-full border-0 sm:h-[360px]" />
            </section>
          )}

          <section id="provider-services" className="mt-6 scroll-mt-[110px]">
            <h2 className="mb-4 text-[20px] font-bold text-[#222]">Available Services</h2>
            {servicesResult.error ? (
              <p className="text-[14px] text-[#777]">Services are temporarily unavailable.</p>
            ) : providerServices.length ? (
              <ServiceList services={providerServices} />
            ) : (
              <p className="text-[14px] text-[#777]">No active services are currently listed for this provider.</p>
            )}
          </section>

          <div className="mt-6 grid gap-7 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <Link href="/find-care" className="inline-flex min-h-[50px] w-full max-w-[300px] items-center justify-center gap-3 rounded-[18px] border border-[#0cad4a] px-6 text-[16px] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3]">
                <ArrowLeft className="size-5" /> Back to Search
              </Link>
            </div>
            <div className="lg:justify-self-center">
              <h2 className="text-[22px] font-bold text-black">Book an Appointment</h2>
              <p className="mt-1 max-w-[350px] text-[16px] leading-5 text-[#777]">
                Choose a convenient date and time to see {provider.name}
              </p>
              <Link href={`/bookings/${encodeURIComponent(String(provider.id))}/select-date-time`} className="mt-4 inline-flex min-h-[48px] items-center gap-3 rounded-[18px] bg-[#0cad4a] px-6 text-[16px] font-semibold text-white transition hover:bg-[#099a42]">
                <CalendarDays className="size-5" /> Book Appointment <ArrowRight className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
