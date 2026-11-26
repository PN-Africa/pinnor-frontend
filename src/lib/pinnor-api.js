
const API_URL = (
  process.env.NEXT_PUBLIC_PINNOR_API_URL || ""
).replace(/\/+$/, "");

export async function pinnorApi(
  path,
  {
    method = "GET",
    body,
    headers = {},
    signal,
  } = {}
) {
  if (!API_URL) {
    throw new Error(
      "Pinnor API URL is not configured."
    );
  }

  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//")
  ) {
    throw new Error(
      "API path must begin with a single /."
    );
  }

  const response = await fetch(
    `${API_URL}${path}`,
    {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined
          ? {
              "Content-Type": "application/json",
            }
          : {}),
        ...headers,
      },
      ...(body !== undefined
        ? {
            body: JSON.stringify(body),
          }
        : {}),
      cache: "no-store",
      signal,
    }
  );

  const responseText = await response.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  if (!response.ok) {
    const message =
      data &&
      typeof data === "object"
        ? data.message ||
          data.error ||
          `API request failed (${response.status})`
        : `API request failed (${response.status})`;

    throw new Error(
      Array.isArray(message)
        ? message.join(", ")
        : String(message)
    );
  }

  return data;
}
