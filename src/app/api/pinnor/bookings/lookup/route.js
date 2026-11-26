
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============================================================
// BACKEND CONFIGURATION
// ============================================================

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

// ============================================================
// HELPERS
// ============================================================

function cleanString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
    },
  });
}

function errorResponse(message, status, code) {
  return respond(
    {
      success: false,
      error: code,
      message,
    },
    status
  );
}

// ============================================================
// POST /api/pinnor/bookings/lookup
// ============================================================

export async function POST(request) {
  // ==========================================================
  // READ GUEST LOOKUP DETAILS
  // ==========================================================

  let body;

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "Please provide valid booking lookup information.",
      400,
      "INVALID_REQUEST"
    );
  }

  const reference = cleanString(body?.reference);
  const patientEmail = cleanString(
    body?.patientEmail
  ).toLowerCase();

  // ==========================================================
  // VALIDATION
  // ==========================================================

  if (
    !reference ||
    reference.length > 128 ||
    !/^[A-Za-z0-9_-]+$/.test(reference)
  ) {
    return errorResponse(
      "Please enter a valid booking reference.",
      400,
      "INVALID_REFERENCE"
    );
  }

  if (
    !patientEmail ||
    patientEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      patientEmail
    )
  ) {
    return errorResponse(
      "Please enter a valid patient email address.",
      400,
      "INVALID_EMAIL"
    );
  }

  // ==========================================================
  // BUILD KELVIN'S DOCUMENTED LOOKUP URL
  // ==========================================================

  const url = new URL(
    `${BACKEND_URL}/api/bookings/${encodeURIComponent(reference)}`
  );

  url.searchParams.set(
    "patientEmail",
    patientEmail
  );

  // ==========================================================
  // REQUEST REAL BOOKING FROM BACKEND
  // ==========================================================

  let response;

  try {
    response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return errorResponse(
      "Unable to connect to the booking service. Please try again.",
      502,
      "BOOKING_SERVICE_UNAVAILABLE"
    );
  }

  // ==========================================================
  // PARSE BACKEND RESPONSE
  // ==========================================================

  let result;

  try {
    result = await response.json();
  } catch {
    return errorResponse(
      "The booking service returned an invalid response.",
      502,
      "INVALID_BACKEND_RESPONSE"
    );
  }

  // ==========================================================
  // HANDLE LOOKUP ERRORS
  // ==========================================================

  if (
    !response.ok ||
    result?.success === false
  ) {
    const status = response.ok
      ? 502
      : response.status;

    if (status === 400) {
      return errorResponse(
        "Please check your booking reference and email address.",
        400,
        "INVALID_LOOKUP_DETAILS"
      );
    }

    if (status === 404) {
      return errorResponse(
        "No booking was found with those details.",
        404,
        "BOOKING_NOT_FOUND"
      );
    }

    if (status === 429) {
      return errorResponse(
        "Too many lookup attempts. Please try again later.",
        429,
        "RATE_LIMITED"
      );
    }

    return errorResponse(
      status >= 500
        ? "The booking service is currently unavailable."
        : "Unable to retrieve your booking.",
      status,
      "LOOKUP_FAILED"
    );
  }

  // ==========================================================
  // VALIDATE RESPONSE STRUCTURE
  // ==========================================================

  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result)
  ) {
    return errorResponse(
      "The booking service returned an unexpected response.",
      502,
      "UNEXPECTED_RESPONSE"
    );
  }

  // Kelvin's Swagger confirms that a successful
  // lookup returns HTTP 200, but does not yet
  // define the complete response schema.
  //
  // Preserve the actual response. Do not
  // create mock booking details or references.

  return respond(result, 200);
}
