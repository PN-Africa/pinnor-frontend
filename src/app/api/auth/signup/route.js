import { NextResponse } from "next/server";

export const runtime = "nodejs";

function reply(data, status) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

export async function POST(request) {
  const backend = (
    process.env.PINNOR_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (!/^https:\/\//i.test(backend)) {
    return reply(
      {
        success: false,
        error: "BACKEND_URL_NOT_CONFIGURED",
        message: "Registration service is not configured."
      },
      503
    );
  }

  let input;

  try {
    input = await request.json();
  } catch {
    return reply(
      {
        success: false,
        error: "INVALID_REQUEST",
        message: "Invalid registration request."
      },
      400
    );
  }

  const fullName =
    typeof input?.fullName === "string"
      ? input.fullName.trim()
      : "";

  const email =
    typeof input?.email === "string"
      ? input.email.trim().toLowerCase()
      : "";

  const phone =
    typeof input?.phone === "string"
      ? input.phone.trim()
      : "";

  const password = input?.password;

  if (!fullName || !email || !phone || !password) {
    return reply(
      {
        success: false,
        error: "MISSING_FIELDS",
        message: "Full name, email, phone, and password are required."
      },
      400
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(
      {
        success: false,
        error: "INVALID_EMAIL",
        message: "Please enter a valid email address."
      },
      400
    );
  }

  if (
    typeof password !== "string" ||
    password.length < 8
  ) {
    return reply(
      {
        success: false,
        error: "WEAK_PASSWORD",
        message: "Your password must contain at least 8 characters."
      },
      400
    );
  }

  try {
    const response = await fetch(
      `${backend}/api/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(20000)
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok || result?.success !== true) {
      return reply(
        {
          success: false,
          error: result?.error || "REGISTRATION_FAILED",
          message:
            result?.message ||
            result?.error ||
            "Registration could not be completed."
        },
        response.status >= 400 && response.status <= 599
          ? response.status
          : 502
      );
    }

    return reply(
      {
        success: true,
        message:
          result.message ||
          "Registration successful. Please check your email for verification instructions.",
        data: result.data
      },
      201
    );
  } catch (error) {
    console.error("Signup route error:", error);

    return reply(
      {
        success: false,
        error: "REGISTRATION_SERVICE_UNAVAILABLE",
        message: "Unable to reach the registration service. Please try again."
      },
      502
    );
  }
}
