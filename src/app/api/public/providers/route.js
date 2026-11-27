import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://backend-pinnor-pn3.onrender.com"
).trim().replace(/\/+$/, "");

export async function GET() {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/providers`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    const result = await response.json().catch(() => null);

    if (
      !response.ok ||
      result?.success !== true ||
      !Array.isArray(result.data)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            result?.message ||
            result?.error ||
            "Unable to retrieve public providers.",
        },
        { status: response.ok ? 502 : response.status }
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
    console.error("Public providers API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to provider service.",
      },
      { status: 502 }
    );
  }
}
