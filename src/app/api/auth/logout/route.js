import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("pinnor_access")?.value;

  const backend = (
    process.env.PINNOR_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    ""
  ).trim().replace(/\/+$/, "");

  if (backend && accessToken) {
    try {
      await fetch(`${backend}/api/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json"
        },
        cache: "no-store"
      });
    } catch (error) {
      console.error("Backend logout error:", error.message);
    }
  }

  const response = NextResponse.json({
    success: true,
    message: "Logout successful"
  });

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0
  };

  response.cookies.set("pinnor_access", "", options);
  response.cookies.set("pinnor_refresh", "", options);

  return response;
}
