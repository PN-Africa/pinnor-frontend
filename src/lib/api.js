const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

if (!BASE_URL) {
  console.error(
    "NEXT_PUBLIC_API_URL is missing. Configure the backend URL in .env.local."
  );
}

async function request(path, options = {}) {
  if (!BASE_URL) {
    throw new Error("Backend URL is not configured.");
  }

  const { headers, ...rest } = options;

  let response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    });
  } catch (error) {
    throw new Error(
      "Unable to connect to the backend. Please try again."
    );
  }

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      body.message ||
      body.error ||
      "Something went wrong. Please try again."
    );
  }

  return body;
}

export const apiGet = (path) => request(path);

export const apiPost = (path, data) =>
  request(path, {
    method: "POST",
    body: JSON.stringify(data),
  });
