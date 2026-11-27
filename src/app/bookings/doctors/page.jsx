
import DoctorResults from "@/components/care/DoctorResults";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Our Doctors | Pinnor",
  description:
    "Explore healthcare providers and book an appointment on Pinnor.",
};

export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

// ============================================================
// FETCH FROM PINNOR BACKEND
// ============================================================

async function fetchBackendData(endpoint) {
  const response = await fetch(
    `${BACKEND_URL}${endpoint}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    }
  );

  if (!response.ok) {
    throw new Error(
      `${endpoint} returned ${response.status}`
    );
  }

  const result = await response.json();

  if (
    result?.success !== true ||
    !Array.isArray(result.data)
  ) {
    throw new Error(
      `Invalid response from ${endpoint}`
    );
  }

  return result.data;
}

// ============================================================
// NORMALIZE TEXT
// ============================================================

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ============================================================
// CHECK ACTIVE STATUS
// ============================================================

function isActive(status) {
  return (
    String(status || "")
      .trim()
      .toLowerCase() === "active"
  );
}

// ============================================================
// DOCTORS PAGE
// ============================================================

export default async function DoctorsPage({
  searchParams,
}) {
  const params = await searchParams;

  const departmentId =
    typeof params?.department === "string"
      ? params.department
      : "";

  const providerId =
    typeof params?.provider === "string"
      ? params.provider
      : "";

  const returnTo =
    params?.returnTo === "review"
      ? "review"
      : "";

  let doctors = [];
  let error = "";

  try {
    // ========================================================
    // FETCH LIVE PROVIDERS AND SERVICES
    // ========================================================

    const [providers, services] = await Promise.all([
      fetchBackendData("/api/providers"),
      fetchBackendData("/api/services"),
    ]);

    // ========================================================
    // ONLY ACTIVE SERVICES
    // ========================================================

    const activeServices = services.filter(
      (service) =>
        service?.id &&
        (service?.provider_id || service?.providerId) &&
        isActive(service.status)
    );

    // ========================================================
    // GROUP ACTIVE SERVICES BY PROVIDER
    // ========================================================

    const servicesByProvider = new Map();

    for (const service of activeServices) {
      const ownerId =
        service.provider_id || service.providerId;

      const providerKey = String(ownerId);

      if (!servicesByProvider.has(providerKey)) {
        servicesByProvider.set(providerKey, []);
      }

      servicesByProvider.get(providerKey).push({
        id: service.id,
        providerId: ownerId,
        name: service.name || "",
        description: service.description || "",
        durationMinutes:
          service.duration_minutes ??
          service.durationMinutes ??
          null,
        status: service.status,
      });
    }

    // ========================================================
    // ACTIVE PROVIDERS WITH ACTIVE SERVICES
    // ========================================================

    doctors = providers
      .filter((provider) => {
        if (!provider?.id || !isActive(provider.status)) {
          return false;
        }

        const providerServices =
          servicesByProvider.get(
            String(provider.id)
          ) || [];

        return providerServices.length > 0;
      })
      .map((provider) => {
        const address =
          typeof provider.address === "string"
            ? provider.address.trim()
            : "";

        const image =
          provider.image_url ||
          provider.image ||
          null;

        return {
          // Provider identity
          id: provider.id,
          name: provider.name || "",
          specialty: provider.specialty || "",
          speciality: provider.specialty || "",
          bio: provider.bio || "",
          description: provider.description || "",
          email: provider.email || "",
          phone: provider.phone || "",
          status: provider.status,

          // Real backend picture
          image_url: image,
          imageUrl: image,
          image,

          // Real backend location
          address,
          location: address,

          // Fixed MVP facility
          facilityId: "royal-medical-centre",
          facilityName: "Royal Medical Center",
          facility: "Royal Medical Center",

          // Map coordinates
          latitude: provider.latitude ?? null,
          longitude: provider.longitude ?? null,

          // Website
          website: provider.website || "",

          // Avoid inventing professional details
          experience: "",
          licenseNumber: "",
          languages: [],
          workingHours: [],

          // Real active services
          services:
            servicesByProvider.get(
              String(provider.id)
            ) || [],
        };
      });

    // ========================================================
    // FILTER BY SELECTED PROVIDER
    // ========================================================

    if (providerId) {
      doctors = doctors.filter(
        (doctor) =>
          String(doctor.id) === String(providerId)
      );
    }

    // ========================================================
    // FILTER BY DEPARTMENT
    // ========================================================

    else if (departmentId) {
      const matched = doctors.filter(
        (doctor) =>
          normalizeText(doctor.specialty) ===
          normalizeText(departmentId)
      );

      // Preserve existing behavior for legacy department IDs.
      if (matched.length > 0) {
        doctors = matched;
      }
    }
  } catch (fetchError) {
    console.error(
      "Pinnor doctors page error:",
      fetchError
    );

    error =
      "Unable to load healthcare providers and services right now.";
  }

  // ==========================================================
  // PAGE RENDER
  // ==========================================================

  return (
    <>
      {error ? (
        <main className="site-frame flex min-h-[500px] items-center justify-center py-16">
          <div className="text-center">
            <h1 className="text-[26px] font-bold text-black">
              Unable to load doctors
            </h1>

            <p className="mt-3 text-[#707070]">
              {error}
            </p>

            <a
              href="/bookings/doctors"
              className="mt-6 inline-flex min-h-[48px] items-center rounded-[10px] bg-[#0cad4a] px-7 font-semibold text-white"
            >
              Try Again
            </a>
          </div>
        </main>
      ) : (
        <DoctorResults
          doctors={doctors}
          facilityName="Royal Medical Center"
          departmentName=""
          returnTo={returnTo}
        />
      )}

      <Footer />
    </>
  );
}
