
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ============================================================
// PINNOR BACKEND CONFIGURATION
// ============================================================

const BACKEND = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================================
// HELPERS
// ============================================================

function errorResponse(message, status, errors) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors ? { errors } : {}),
    },
    { status }
  );
}

function cleanString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

async function parseBackendResponse(response) {
  if (response.status === 204) {
    return new Response(null, {
      status: 204,
    });
  }

  const result = await response
    .json()
    .catch(() => null);

  if (!result) {
    return errorResponse(
      "The Pinnor backend returned an invalid response.",
      502
    );
  }

  return NextResponse.json(result, {
    status: response.status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

// ============================================================
// GET — ADMIN APPOINTMENTS
// ============================================================

export async function GET() {
  try {
    const cookieStore = await cookies();

    const token =
      cookieStore.get("pinnor_access")?.value;

    if (!token) {
      return errorResponse(
        "Authentication required. Please sign in again.",
        401
      );
    }

    const response = await fetch(
      `${BACKEND}/api/appointments`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    return await parseBackendResponse(response);
  } catch (error) {
    console.error(
      "Pinnor Admin appointments GET error:",
      error
    );

    return errorResponse(
      error?.name === "TimeoutError"
        ? "The appointments server timed out."
        : "Unable to retrieve appointments.",
      502
    );
  }
}

// ============================================================
// POST — CREATE GUEST APPOINTMENT BOOKING
// ============================================================

export async function POST(request) {
  let body;

  // ==========================================================
  // STEP 1: READ REQUEST BODY
  // ==========================================================

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "Invalid booking request JSON.",
      400
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return errorResponse(
      "Booking details must be a JSON object.",
      400
    );
  }

  const {
    slotId,
    patientName,
    patientEmail,
    patientPhone,
    patientMessage,
  } = body;

  // ==========================================================
  // STEP 2: VALIDATE BOOKING DETAILS
  // ==========================================================

  const validationErrors = {};

  if (
    typeof slotId !== "string" ||
    !UUID.test(cleanString(slotId))
  ) {
    validationErrors.slotId = [
      "A valid appointment slot ID is required.",
    ];
  }

  if (
    typeof patientName !== "string" ||
    !patientName.trim()
  ) {
    validationErrors.patientName = [
      "Patient name is required.",
    ];
  }

  if (
    typeof patientEmail !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      cleanString(patientEmail)
    )
  ) {
    validationErrors.patientEmail = [
      "A valid patient email address is required.",
    ];
  }

  if (
    typeof patientPhone !== "string" ||
    !patientPhone.trim()
  ) {
    validationErrors.patientPhone = [
      "Patient phone number is required.",
    ];
  }

  if (
    patientMessage !== undefined &&
    patientMessage !== null &&
    typeof patientMessage !== "string"
  ) {
    validationErrors.patientMessage = [
      "Patient message must be text.",
    ];
  }

  if (
    Object.keys(validationErrors).length > 0
  ) {
    return errorResponse(
      "Please provide valid booking details.",
      400,
      validationErrors
    );
  }

  // ==========================================================
  // STEP 3: PREPARE DOCUMENTED BACKEND PAYLOAD
  // ==========================================================

  const payload = {
    slotId: cleanString(slotId),
    patientName: cleanString(patientName),
    patientEmail: cleanString(patientEmail),
    patientPhone: cleanString(patientPhone),
    patientMessage: cleanString(patientMessage),
  };

  // The backend derives provider and service IDs
  // from the selected availability slot.

  // ==========================================================
  // STEP 4: FORWARD REQUEST TO PINNOR BACKEND
  // ==========================================================

  try {
    const response = await fetch(
      `${BACKEND}/api/bookings`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    // Log the backend status without exposing
    // patient information.
    console.info(
      "[Pinnor Booking] Backend status:",
      response.status
    );

    // Preserve the backend's actual HTTP status
    // and JSON error details.
    return await parseBackendResponse(response);
  } catch (error) {
    console.error(
      "Pinnor guest booking POST error:",
      error
    );

    return errorResponse(
      error?.name === "TimeoutError"
        ? "Booking server timed out. Check your booking status before retrying."
        : "Unable to communicate with the booking server. Check your booking status before retrying.",
      502
    );
  }
}
