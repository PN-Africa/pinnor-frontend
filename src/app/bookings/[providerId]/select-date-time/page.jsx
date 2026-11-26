
import { notFound } from "next/navigation";

import AppointmentAvailability from "@/components/availability/AppointmentAvailability";

export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  "https://backend-pinnor-pn3.onrender.com"
).replace(/\/+$/, "");

export default async function SelectDateTimePage({
  params,
}) {
  const { providerId } = await params;

  if (!providerId) {
    notFound();
  }

  let provider = null;

  try {
    const response = await fetch(
      `${BACKEND_URL}/api/providers`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(
        "Unable to retrieve providers."
      );
    }

    const result = await response.json();

    if (
      result?.success !== true ||
      !Array.isArray(result.data)
    ) {
      throw new Error(
        "Unexpected providers response."
      );
    }

    provider =
      result.data.find(
        (item) =>
          item.id === providerId &&
          item.status === "active"
      ) || null;
  } catch (error) {
    console.error(
      "Unable to load selected provider:",
      error
    );

    return (
      <main className="site-frame py-20 text-center">
        <h1 className="text-2xl font-bold">
          Unable to load doctor
        </h1>

        <p className="mt-3 text-[#707070]">
          Please try again shortly.
        </p>

        <a
          href="/bookings/doctors"
          className="mt-6 inline-flex rounded-lg bg-[#0cad4a] px-6 py-3 font-semibold text-white"
        >
          Back to Doctors
        </a>
      </main>
    );
  }

  if (!provider) {
    notFound();
  }

  return (
    <AppointmentAvailability provider={provider} />
  );
}
