"use client";

import { usePathname } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";

export default function AdminShell({ children }) {
  const pathname = usePathname();

  const isStandaloneAdminPage =
    pathname.startsWith("/admin/providers/new");

  if (isStandaloneAdminPage) {
    return (
      <div className="min-h-screen bg-white">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminTopbar />

        <main className="min-h-[calc(100vh-112px)]">
          {children}
        </main>
      </div>
    </div>
  );
}
