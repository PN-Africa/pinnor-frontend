
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  "https://backend-pinnor-pn3.onrender.com"
).trim().replace(/\/+$/, "");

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
        signal: AbortSignal.timeout(30000),
      }
    );

    if (!response.ok) {
      return Response.json(
        {
          success: false,
          error: "Unable to load services.",
        },
        { status: 502 }
      );
    }

    const result = await response.json();

    if (
      result?.success !== true ||
      !Array.isArray(result.data)
    ) {
      return Response.json(
        {
          success: false,
          error: "Invalid services response.",
        },
        { status: 502 }
      );
    }

    const services = result.data.filter(
      (service) =>
        String(service?.status || "")
          .trim()
          .toLowerCase() === "active"
    );

    return Response.json(
      {
        success: true,
        data: services,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "Public services API error:",
      error
    );

    return Response.json(
      {
        success: false,
        error: "Unable to reach the services backend.",
      },
      { status: 502 }
    );
  }
}
