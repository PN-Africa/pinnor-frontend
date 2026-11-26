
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
// SUPPORTED ADMIN ACTIONS
// ============================================================

const RESOURCES = {
  providers: new Set(["status"]),
  services: new Set(["status"]),
  availability: new Set([
    "publish",
    "unpublish",
    "block",
  ]),
};

function errorResponse(message, status) {
  return Response.json(
    {
      success: false,
      error: message,
    },
    { status }
  );
}

function validId(value) {
  return (
    typeof value === "string" &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(value)
  );
}

function isDataObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

// ============================================================
// ADMIN MUTATION PROXY
// ============================================================

export async function POST(request) {
  const token =
    request.cookies.get("pinnor_access")?.value;

  if (!token) {
    return errorResponse(
      "Authentication required. Please sign in again.",
      401
    );
  }

  let input;

  try {
    const raw = await request.text();

    if (raw.length > 65536) {
      return errorResponse(
        "Request is too large.",
        413
      );
    }

    input = JSON.parse(raw);
  } catch {
    return errorResponse(
      "Invalid request JSON.",
      400
    );
  }

  const {
    resource,
    method = "POST",
    id,
    action,
    data,
  } = input || {};

  // ==========================================================
  // VALIDATE RESOURCE
  // ==========================================================

  if (
    typeof resource !== "string" ||
    !Object.prototype.hasOwnProperty.call(
      RESOURCES,
      resource
    )
  ) {
    return errorResponse(
      "Unsupported Admin resource.",
      400
    );
  }

  const httpMethod =
    String(method).toUpperCase();

  if (
    !["POST", "PATCH", "DELETE"].includes(
      httpMethod
    )
  ) {
    return errorResponse(
      "Unsupported Admin operation.",
      405
    );
  }

  // ==========================================================
  // VALIDATE ID AND ACTION
  // ==========================================================

  if (
    httpMethod === "POST" &&
    (id || action)
  ) {
    return errorResponse(
      "Create requests cannot include an ID or action.",
      400
    );
  }

  if (
    ["PATCH", "DELETE"].includes(httpMethod) &&
    !validId(id)
  ) {
    return errorResponse(
      "A valid record ID is required.",
      400
    );
  }

  if (
    action &&
    (
      httpMethod !== "PATCH" ||
      !RESOURCES[resource].has(action)
    )
  ) {
    return errorResponse(
      "Unsupported Admin action.",
      400
    );
  }

  if (
    httpMethod === "DELETE" &&
    action
  ) {
    return errorResponse(
      "Delete cannot include an action.",
      400
    );
  }

  // ==========================================================
  // VALIDATE REQUEST BODY
  // ==========================================================

  const requiresBody =
    httpMethod !== "DELETE" && !action;

  if (
    requiresBody &&
    !isDataObject(data)
  ) {
    return errorResponse(
      "A JSON data object is required.",
      400
    );
  }

  if (
    data !== undefined &&
    !isDataObject(data)
  ) {
    return errorResponse(
      "Request data must be a JSON object.",
      400
    );
  }

  // Provider status changes have an explicit target status.
  if (
    resource === "providers" &&
    action === "status"
  ) {
    if (
      data?.status !== "active" &&
      data?.status !== "inactive"
    ) {
      return errorResponse(
        "Provider status must be active or inactive.",
        400
      );
    }
  }

  // ==========================================================
  // BUILD BACKEND PATH
  // ==========================================================

  let path = `/api/${resource}`;

  if (id) {
    path += `/${encodeURIComponent(id)}`;
  }

  if (action) {
    path += `/${action}`;
  }

  // Include data when supplied, including status actions.
  const sendBody =
    httpMethod !== "DELETE" &&
    data !== undefined;

  // ==========================================================
  // FORWARD REQUEST TO BACKEND
  // ==========================================================

  try {
    const upstream = await fetch(
      `${BACKEND_URL}${path}`,
      {
        method: httpMethod,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          ...(sendBody
            ? {
                "Content-Type":
                  "application/json",
              }
            : {}),
        },
        ...(sendBody
          ? {
              body: JSON.stringify(data),
            }
          : {}),
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    if (upstream.status === 204) {
      return new Response(null, {
        status: 204,
      });
    }

    const raw = await upstream.text();

    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      return Response.json(
        {
          success: false,
          error:
            "Backend returned an unexpected response.",
          upstreamStatus: upstream.status,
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
      "Pinnor Admin mutation proxy error:",
      error
    );

    return Response.json(
      {
        success: false,
        error:
          "Unable to reach the Pinnor backend.",
        detail:
          error?.name === "TimeoutError"
            ? "Backend request timed out."
            : "Backend connection failed.",
      },
      { status: 502 }
    );
  }
}
