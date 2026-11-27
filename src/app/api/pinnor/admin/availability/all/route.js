
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_PINNOR_API_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

// ============================================================
// GET ALL ADMIN AVAILABILITY RECORDS
// ============================================================

export async function GET(request) {
  const token =
    request.cookies.get("pinnor_access")?.value;

  if (!token) {
    return Response.json(
      {
        success: false,
        error:
          "Authentication required. Please sign in again.",
      },
      { status: 401 }
    );
  }

  try {
    const upstream = await fetch(
      `${BACKEND_URL}/api/availability/admin/all`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    const result = await upstream
      .json()
      .catch(() => null);

    if (!result) {
      return Response.json(
        {
          success: false,
          error:
            "Backend returned an invalid availability response.",
        },
        { status: 502 }
      );
    }

    return Response.json(result, {
      status: upstream.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(
      "Admin availability overview proxy:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Unable to reach the Pinnor backend.",
      },
      { status: 502 }
    );
  }
}
