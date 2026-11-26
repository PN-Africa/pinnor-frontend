
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

export async function GET() {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/services`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    const result = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.message ||
            result?.error ||
            "Unable to retrieve healthcare services.",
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
          message: "Invalid services response from backend.",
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
    console.error("Pinnor services API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not connect to backend.",
      },
      { status: 502 }
    );
  }
}
