
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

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

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("pinnor_access")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin authentication required.",
        },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${BACKEND_URL}/api/availability/admin/all`,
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

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.message ||
            result?.error ||
            "Unable to retrieve Admin availability.",
        },
        { status: response.status }
      );
    }

    if (
      result?.success !== true ||
      !Array.isArray(result.data)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Admin availability response.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: result.data,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Pinnor Admin availability error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to Admin availability.",
      },
      { status: 502 }
    );
  }
}
