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

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
]);

function errorResponse(message, status) {
  return Response.json(
    {
      success: false,
      error: message,
    },
    { status }
  );
}

export async function POST(request, { params }) {
  const { id } = await params;

  if (
    typeof id !== "string" ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(id)
  ) {
    return errorResponse(
      "A valid provider ID is required.",
      400
    );
  }

  const token =
    request.cookies.get("pinnor_access")?.value;

  if (!token) {
    return errorResponse(
      "Authentication required. Please sign in again.",
      401
    );
  }

  let image;

  try {
    const formData = await request.formData();
    image = formData.get("image");
  } catch {
    return errorResponse(
      "Invalid image upload request.",
      400
    );
  }

  if (!(image instanceof File)) {
    return errorResponse(
      "Please select a profile image.",
      400
    );
  }

  if (!ALLOWED_TYPES.has(image.type)) {
    return errorResponse(
      "Only JPG and PNG images are supported.",
      400
    );
  }

  if (
    image.size === 0 ||
    image.size > MAX_IMAGE_SIZE
  ) {
    return errorResponse(
      "Image must be no larger than 2 MB.",
      413
    );
  }

  try {
    const uploadData = new FormData();

    uploadData.append(
      "image",
      image,
      image.name || "provider-image"
    );

    const upstream = await fetch(
      `${BACKEND_URL}/api/providers/${encodeURIComponent(id)}/image`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: uploadData,
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      }
    );

    const result = await upstream
      .json()
      .catch(() => null);

    if (!result) {
      return errorResponse(
        "Backend returned an invalid upload response.",
        502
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
      "Pinnor provider image upload failed:",
      error
    );

    return errorResponse(
      "Unable to upload provider image.",
      502
    );
  }
}
