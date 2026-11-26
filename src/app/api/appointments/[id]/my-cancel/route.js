import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function respond(data, status) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function PATCH(request, context) {
  const token = request.cookies.get("pinnor_access")?.value;

  if (!token) {
    return respond(
      {
        success: false,
        error: "UNAUTHORIZED",
        message: "Please log in to cancel an appointment.",
      },
      401
    );
  }

  const { id } = await context.params;

  if (!id) {
    return respond(
      {
        success: false,
        error: "MISSING_APPOINTMENT_ID",
        message: "Appointment ID is required.",
      },
      400
    );
  }

  const backend = (
    process.env.PINNOR_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    ""
  ).trim().replace(/\/+$/, "");

  if (!/^https:\/\//i.test(backend)) {
    return respond(
      {
        success: false,
        error: "BACKEND_NOT_CONFIGURED",
        message: "Backend URL is not configured.",
      },
      503
    );
  }

  try {
    const response = await fetch(
      `${backend}/api/appointments/${encodeURIComponent(id)}/my-cancel`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    const data = await response.json().catch(() => null);

    return respond(
      data || {
        success: false,
        message: "Invalid response from appointment service.",
      },
      response.status
    );
  } catch {
    return respond(
      {
        success: false,
        error: "CANCELLATION_UNAVAILABLE",
        message: "Unable to cancel this appointment right now.",
      },
      502
    );
  }
}
