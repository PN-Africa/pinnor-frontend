"use client";

export async function signInPatient(email, password) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    typeof password !== "string" ||
    !password
  ) {
    throw new Error("Enter a valid email and password.");
  }

  // Next.js forwards credentials to Kelvin's backend.
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    credentials: "same-origin",
    cache: "no-store",
    body: JSON.stringify({
      email: normalizedEmail,
      password,
    }),
  });

  const result = await response.json().catch(() => null);

  if (
    !response.ok ||
    result?.success !== true ||
    result?.authenticated !== true
  ) {
    throw new Error(
      result?.error ||
        "Login failed. Please check your details."
    );
  }

  const check = await fetch("/api/auth/me", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const session = await check.json().catch(() => null);

  if (
    !check.ok ||
    session?.authenticated !== true
  ) {
    throw new Error(
      "Your login session could not be verified."
    );
  }

  return {
    authenticated: true,
  };
}
