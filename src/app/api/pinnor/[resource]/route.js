
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ALLOWED_RESOURCES = new Set([
  "providers",
  "services",
  "availability",
]);

const BACKEND = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.PINNOR_API_URL ||
  ""
)
  .trim()
  .replace(/\/+$/, "");

export async function GET(request, { params }) {
  const { resource } = await params;

  if (!ALLOWED_RESOURCES.has(resource)) {
    return NextResponse.json(
      { error: "Unsupported resource" },
      { status: 404 }
    );
  }

  if (!BACKEND) {
    return NextResponse.json(
      {
        error: "Backend URL is not configured",
        detail: "Check NEXT_PUBLIC_API_BASE_URL in .env.local",
      },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(
      `${BACKEND}/api/${resource}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      }
    );

    const text = await response.text();

    let data;

    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error: "Backend returned invalid JSON",
          upstreamStatus: response.status,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(data, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Pinnor backend request failed:", error);

    return NextResponse.json(
      {
        error: "Could not connect to backend",
        detail:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      { status: 502 }
    );
  }
}
