
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_BACKEND_URL ||
  "https://backend-pinnor-pn3.onrender.com"
).replace(/\/+$/, "");

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { bookingReference, patientEmail } = body || {};

    if (
      typeof bookingReference !== "string" ||
      !bookingReference.trim() ||
      typeof patientEmail !== "string" ||
      !patientEmail.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking reference and email are required.",
        },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${BACKEND_URL}/api/bookings/cancel`,
      {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingReference: bookingReference.trim(),
          patientEmail: patientEmail.trim(),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      }
    );

    const raw = await response.text();
    let result;

    try {
      result = raw ? JSON.parse(raw) : {};
    } catch {
      result = {};
    }

    return NextResponse.json(result, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Guest booking cancellation error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to cancel your booking right now. Please try again.",
      },
      { status: 502 }
    );
  }
}
