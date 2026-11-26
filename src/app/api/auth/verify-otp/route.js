
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function reply(body, status) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request) {
  const backend = (
    process.env.PINNOR_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (!/^https:\/\//i.test(backend)) {
    return reply(
      {
        success: false,
        error: "Verification service is not configured.",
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
        error: "Invalid verification request.",
      },
      400
    );
  }

  const email = String(input?.email || "")
    .trim()
    .toLowerCase();

  const token = String(input?.token || "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(
      {
        success: false,
        error: "A valid email address is required.",
      },
      400
    );
  }

  if (!/^\d{8}$/.test(token)) {
    return reply(
      {
        success: false,
        error: "Enter the complete 8-digit email code.",
      },
      400
    );
  }

  try {
    const response = await fetch(
      `${backend}/api/auth/verify-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          token,
        }),
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(20000),
      }
    );

    let result = null;

    try {
      result = await response.json();
    } catch {
      // Handle an empty successful response.
    }

    if (!response.ok || result?.success === false) {
      const status = response.status;

      let error =
        "The verification code is invalid or has expired.";

      if (status === 429) {
        error =
          "Too many verification attempts. Try again later.";
      } else if (status >= 500) {
        error =
          "The verification service is temporarily unavailable.";
      } else if (status !== 400) {
        error =
          "Email verification could not be completed.";
      }

      return reply(
        {
          success: false,
          error,
        },
        status >= 400 && status <= 599
          ? status
          : 502
      );
    }

    // Verify the email only. Do not expose any
    // backend access or refresh tokens.
    return reply(
      {
        success: true,
        message: "Email verified successfully.",
      },
      200
    );
  } catch {
    return reply(
      {
        success: false,
        error:
          "Unable to reach the verification service.",
      },
      502
    );
  }
}
