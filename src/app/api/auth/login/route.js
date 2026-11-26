import { NextResponse } from "next/server";

const getBackendUrl = () => {
  const backend = (
    process.env.PINNOR_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    ""
  ).trim().replace(/\/+$/, "");

  return backend;
};

export async function POST(request) {
  try {
    const backend = getBackendUrl();

    if (!backend) {
      return NextResponse.json(
        {
          success: false,
          error: "BACKEND_URL_NOT_CONFIGURED",
          message: "Backend URL is not configured."
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "MISSING_CREDENTIALS",
          message: "Email and password are required."
        },
        { status: 400 }
      );
    }

    const loginResponse = await fetch(`${backend}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password
      }),
      cache: "no-store"
    });

    const loginResult = await loginResponse.json().catch(() => ({}));

    if (!loginResponse.ok || !loginResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: loginResult.error || "LOGIN_FAILED",
          message: loginResult.message || "Unable to log in."
        },
        { status: loginResponse.status || 401 }
      );
    }

    const accessToken = loginResult?.data?.session?.access_token;
    const refreshToken = loginResult?.data?.session?.refresh_token;

    if (!accessToken || !refreshToken) {
      return NextResponse.json(
        {
          success: false,
          error: "SESSION_NOT_FOUND",
          message: "Login succeeded, but no session was returned."
        },
        { status: 500 }
      );
    }

    const userResponse = await fetch(`${backend}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      cache: "no-store"
    });

    const userResult = await userResponse.json().catch(() => ({}));

    if (!userResponse.ok || !userResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: userResult.error || "USER_VERIFICATION_FAILED",
          message: userResult.message || "Unable to verify your account."
        },
        { status: userResponse.status || 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      authenticated: true,
      user: userResult.data?.user || loginResult.data.user
    });

    response.cookies.set("pinnor_access", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60
    });

    response.cookies.set("pinnor_refresh", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30
    });

    return response;
  } catch (error) {
    console.error("Login route error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "LOGIN_SERVER_ERROR",
        message: "An unexpected error occurred during login."
      },
      { status: 500 }
    );
  }
}
