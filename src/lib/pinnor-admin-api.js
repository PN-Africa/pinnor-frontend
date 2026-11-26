/**
 * Send an Admin mutation through the authenticated
 * server-side Pinnor proxy.
 *
 * Authentication uses the HTTP-only pinnor_access cookie.
 *
 * Supported resources:
 *   providers, services, availability
 */

export async function pinnorAdminMutation({
  resource,
  method = "POST",
  id,
  action,
  data,
}) {
  const response = await fetch("/api/pinnor/admin", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify({
      resource,
      method,
      ...(id ? { id } : {}),
      ...(action ? { action } : {}),
      ...(data !== undefined ? { data } : {}),
    }),
    cache: "no-store",
  });

  if (response.status === 204) {
    return null;
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Invalid backend response (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "Your Admin session is missing or expired. Please sign in again."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "This account does not have Admin privileges."
      );
    }

    throw new Error(
      result?.message ||
      result?.error ||
      `Admin request failed (HTTP ${response.status}).`
    );
  }

  return result;
}
