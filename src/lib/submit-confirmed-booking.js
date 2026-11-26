
"use client";

/**
 * PINNOR BOOKING SUBMISSION
 *
 * Converts BookingContext data into Kelvin's
 * documented booking request structure.
 *
 * Sends booking information through:
 * POST /api/pinnor/appointments
 *
 * The Next.js API route then communicates
 * with Kelvin's backend:
 * POST /api/bookings
 */

// ============================================================
// HELPERS
// ============================================================

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cleanString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function getErrorMessage(result, fallback) {
  if (
    typeof result?.message === "string" &&
    result.message.trim()
  ) {
    return result.message;
  }

  if (
    typeof result?.error === "string" &&
    result.error.trim()
  ) {
    return result.error;
  }

  return fallback;
}

// ============================================================
// SUBMIT CONFIRMED BOOKING
// ============================================================

export async function submitConfirmedBooking(
  bookingData,
  options = {}
) {
  const { accessToken, signal } = options;

  if (
    !bookingData ||
    typeof bookingData !== "object"
  ) {
    throw new Error(
      "Booking information is missing."
    );
  }

  // ==========================================================
  // READ ACTUAL BOOKING CONTEXT STRUCTURE
  // ==========================================================

  const patient = bookingData.patient || {};

  const slotId = cleanString(
    bookingData.slotId
  );

  const patientName = cleanString(
    patient.fullName
  );

  const patientEmail = cleanString(
    patient.email
  );

  const patientPhone = cleanString(
    patient.phone
  );

  const patientMessage = cleanString(
    patient.reasonForVisit
  );

  // ==========================================================
  // VALIDATION
  // ==========================================================

  if (!UUID.test(slotId)) {
    throw new Error(
      "Please select a valid appointment slot."
    );
  }

  if (!patientName) {
    throw new Error(
      "Patient full name is required."
    );
  }

  if (
    !patientEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      patientEmail
    )
  ) {
    throw new Error(
      "Please provide a valid email address."
    );
  }

  if (!patientPhone) {
    throw new Error(
      "Patient phone number is required."
    );
  }

  // ==========================================================
  // KELVIN'S DOCUMENTED REQUEST BODY
  // ==========================================================

  const payload = {
    slotId,
    patientName,
    patientEmail,
    patientPhone,
    patientMessage,
  };

  // Do not send unsupported fields:
  // providerId and serviceId are already
  // associated with the selected slot
  // in Kelvin's backend.

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  // Guest bookings do not require a token
  // unless Kelvin changes his backend rules.
  if (accessToken) {
    headers.Authorization =
      `Bearer ${accessToken}`;
  }

  // ==========================================================
  // SEND REQUEST TO NEXT.JS API
  // ==========================================================

  let response;

  try {
    response = await fetch(
      "/api/pinnor/appointments",
      {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        cache: "no-store",
        credentials: "same-origin",
        signal,
      }
    );
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to connect to Pinnor. Please check your internet connection."
    );
  }

  // ==========================================================
  // PARSE BACKEND RESPONSE
  // ==========================================================

  const result = await response
    .json()
    .catch(() => null);

  // ==========================================================
  // HANDLE BOOKING ERRORS
  // ==========================================================

  if (
    !response.ok ||
    !result ||
    result.success === false
  ) {
    let message = getErrorMessage(
      result,
      "Unable to complete your appointment booking."
    );

    if (response.status === 400) {
      message = getErrorMessage(
        result,
        "Please check your booking information."
      );
    }

    if (response.status === 401) {
      message =
        "Authentication is required. Please sign in or contact support.";
    }

    if (response.status === 409) {
      message =
        "This appointment slot is no longer available. Please select another time.";
    }

    const error = new Error(message);

    error.status = response.status;
    error.details =
      result?.errors || null;

    throw error;
  }

  // ==========================================================
  // EXTRACT BACKEND BOOKING REFERENCE
  // ==========================================================

  // Kelvin's exact successful booking response
  // has not yet been shared.
  //
  // Support a direct response, or a booking
  // nested under "data" / "booking".
  // Do not manufacture a booking reference.

  const receipt =
    result.data?.booking ||
    result.data ||
    result.booking ||
    result;

  const reference = cleanString(
    receipt?.reference ||
    receipt?.bookingReference ||
    receipt?.booking_reference ||
    result.reference
  );

  if (!reference) {
    throw new Error(
      "The server accepted the request but did not return a booking reference. Please check your booking status before trying again."
    );
  }

  return {
    reference,
    receipt: {
      confirmedByBackend: true,
      backendReference: reference,
      backendAppointmentId:
        typeof receipt?.id === "string"
          ? receipt.id
          : "",
      emailStatus:
        typeof receipt?.emailStatus === "string"
          ? receipt.emailStatus
          : "not_enabled",
      backendReceipt: receipt,
    },
  };
}

export default submitConfirmedBooking;
