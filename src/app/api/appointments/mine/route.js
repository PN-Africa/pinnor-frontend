
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============================================================
// BACKEND CONFIGURATION
// ============================================================

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

// ============================================================
// RESPONSE HELPER
// ============================================================

function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function cleanString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

// ============================================================
// GET /api/appointments/mine
// ============================================================

export async function GET(request) {
  // ==========================================================
  // AUTHENTICATION
  // ==========================================================

  const token = request.cookies.get(
    "pinnor_access"
  )?.value;

  if (!token) {
    return respond(
      {
        success: false,
        error: "UNAUTHORIZED",
        message:
          "Please log in to view your appointments.",
      },
      401
    );
  }

  // ==========================================================
  // BACKEND CONFIGURATION VALIDATION
  // ==========================================================

  if (!/^https:\/\//i.test(BACKEND_URL)) {
    return respond(
      {
        success: false,
        error: "BACKEND_NOT_CONFIGURED",
        message:
          "Appointment service is not configured.",
      },
      503
    );
  }

  // ==========================================================
  // FETCH REAL PATIENT APPOINTMENTS
  // ==========================================================

  let response;

  try {
    response = await fetch(
      `${BACKEND_URL}/api/appointments/mine`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );
  } catch (error) {
    console.error(
      "Pinnor appointments backend error:",
      error
    );

    return respond(
      {
        success: false,
        error: "APPOINTMENTS_UNAVAILABLE",
        message:
          "Unable to connect to the appointment service.",
      },
      502
    );
  }

  // ==========================================================
  // PARSE BACKEND RESPONSE
  // ==========================================================

  let result;

  try {
    result = await response.json();
  } catch {
    return respond(
      {
        success: false,
        error: "INVALID_BACKEND_RESPONSE",
        message:
          "The appointment service returned an invalid response.",
      },
      502
    );
  }

  // ==========================================================
  // HANDLE BACKEND ERRORS
  // ==========================================================

  if (
    !response.ok ||
    result?.success === false
  ) {
    const status = response.ok
      ? 502
      : response.status;

    const defaultMessages = {
      401:
        "Your session has expired. Please log in again.",
      403:
        "You do not have permission to view these appointments.",
      404:
        "The appointments endpoint could not be found.",
      429:
        "Too many requests. Please try again later.",
    };

    const message =
      cleanString(result?.message) ||
      defaultMessages[status] ||
      "Unable to retrieve your appointments.";

    return respond(
      {
        success: false,
        error:
          cleanString(result?.error) ||
          "APPOINTMENTS_REQUEST_FAILED",
        message,
      },
      status
    );
  }


  let appointments = null;

  if (Array.isArray(result)) {
    appointments = result;
  } else if (Array.isArray(result?.data)) {
    appointments = result.data;
  } else if (
    Array.isArray(result?.appointments)
  ) {
    appointments = result.appointments;
  } else if (
    Array.isArray(result?.data?.appointments)
  ) {
    appointments = result.data.appointments;
  }

  if (!appointments) {
    return respond(
      {
        success: false,
        error: "UNEXPECTED_RESPONSE_FORMAT",
        message:
          "The appointment service returned an unexpected data format.",
      },
      502
    );
  }

  return respond(
    {
      success: true,
      data: appointments,
    },
    200
  );
}
