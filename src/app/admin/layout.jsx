
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pinnor Admin",
};

// ============================================================
// BACKEND CONFIGURATION
// ============================================================

const BACKEND_URL = (
  process.env.PINNOR_API_URL ||
  process.env.PINNOR_BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://backend-pinnor-pn3.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");

// ============================================================
// VERIFY ADMIN SESSION WITH BACKEND
// ============================================================

async function verifyAdminSession() {
  const cookieStore = await cookies();

  const token =
    cookieStore.get("pinnor_access")?.value;

  if (!token) {
    return {
      authenticated: false,
      role: null,
    };
  }

  try {
    const response = await fetch(
      `${BACKEND_URL}/api/auth/me`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    const result = await response
      .json()
      .catch(() => null);

    if (
      !response.ok ||
      result?.success !== true
    ) {
      return {
        authenticated: false,
        role: null,
      };
    }

    const user = result?.data?.user;

    if (!user?.id || !user?.email) {
      return {
        authenticated: false,
        role: null,
      };
    }

    return {
      authenticated: true,
      role: String(user.role || "")
        .trim()
        .toLowerCase(),
    };
  } catch (error) {
    console.error(
      "Pinnor Admin session verification failed:",
      error
    );

    return {
      authenticated: false,
      role: null,
    };
  }
}

// ============================================================
// PROTECTED ADMIN LAYOUT
// ============================================================

export default async function AdminLayout({
  children,
}) {
  const session = await verifyAdminSession();

  // No valid login session.
  if (!session.authenticated) {
    redirect("/login");
  }

  // Authenticated but not an administrator.
  if (session.role !== "admin") {
    redirect("/");
  }

  // Only verified administrators reach this point.
  return (
    <AdminShell>
      {children}
    </AdminShell>
  );
}
