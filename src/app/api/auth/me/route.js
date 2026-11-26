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

export async function GET(request) {
  const token = request.cookies.get("pinnor_access")?.value;

  if (!token) {
    return respond(
      {
        authenticated: false,
        error: "Not authenticated.",
      },
      401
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
        authenticated: false,
        error: "Backend URL is not configured.",
      },
      503
    );
  }

  try {
    const response = await fetch(`${backend}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || data?.success !== true) {
      return respond(
        {
          authenticated: false,
          error: data?.message || "Session is invalid or expired.",
        },
        response.status === 401 || response.status === 403
          ? response.status
          : 502
      );
    }

    const backendUser = data?.data?.user;

    if (!backendUser?.id || !backendUser?.email) {
      return respond(
        {
          authenticated: false,
          error: "User profile information is incomplete.",
        },
        502
      );
    }

    return respond(
      {
        authenticated: true,
        user: {
          id: backendUser.id,
          email: backendUser.email,
          fullName: backendUser.full_name || "",
          phone: backendUser.phone || "",
          avatarUrl: backendUser.avatar_url || "",
          role: backendUser.role,
        },
      },
      200
    );
  } catch {
    return respond(
      {
        authenticated: false,
        error: "Session verification is unavailable.",
      },
      502
    );
  }
}
