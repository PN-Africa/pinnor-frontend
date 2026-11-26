
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_BACKEND_URL ||
  "https://backend-pinnor-pn3.onrender.com"
).replace(/\/+$/, "");

export async function GET() {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/availability`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            result.message ||
            "Unable to fetch available appointments.",
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data: Array.isArray(result.data)
        ? result.data
        : [],
    });
  } catch (error) {
    console.error("Pinnor availability error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to connect to the availability service.",
      },
      { status: 502 }
    );
  }
}
