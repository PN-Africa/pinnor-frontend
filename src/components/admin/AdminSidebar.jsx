"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ClipboardCheck,
  ExternalLink,
  Heart,
  Hospital,
  LayoutDashboard,
  Plus,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";

const MANAGE_LINKS = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Providers / Facilities",
    href: "/admin/providers",
    icon: Hospital,
  },
  {
    label: "Services",
    href: "/admin/services",
    icon: Stethoscope,
  },
  {
    label: "Availability",
    href: "/admin/availability",
    icon: CalendarDays,
  },
  {
    label: "Bookings",
    href: "/admin/bookings",
    icon: ClipboardCheck,
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: Users,
  },
];

const ACCOUNT_LINKS = [
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  function isActive(href) {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return pathname.startsWith(href);
  }

  return (
    <aside className="hidden min-h-screen w-[305px] shrink-0 flex-col bg-[#427a5b] text-white lg:flex xl:w-[320px]">
      {/* Logo */}
      <div className="px-7 pt-5">
        <Link
          href="/admin"
          className="inline-flex items-center gap-3"
        >
          <div className="relative flex size-11 items-center justify-center">
            <Heart
              className="absolute size-full fill-[#08b95c] text-[#08b95c]"
              strokeWidth={1.4}
            />

            <Plus
              className="relative z-10 size-5 text-white"
              strokeWidth={4}
            />
          </div>

          <span className="text-[30px] font-bold tracking-[-0.5px]">
            Pinnor
          </span>
        </Link>
      </div>

      {/* Manage */}
      <div className="mt-14 px-5">
        <p className="px-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/90">
          Manage
        </p>

        <nav className="mt-4 space-y-2">
          {MANAGE_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex min-h-[52px] items-center gap-4 rounded-[10px] px-4 text-[16px] font-medium transition ${
                  active
                    ? "bg-[#d7f8e2] text-[#0aa94e]"
                    : "text-white hover:bg-white/10"
                }`}
              >
                <Icon
                  className="size-6 shrink-0"
                  strokeWidth={1.9}
                />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account */}
      <div className="mt-auto px-5 pb-7">
        <p className="px-2 text-[12px] font-medium uppercase tracking-[0.16em] text-white/90">
          Account
        </p>

        <nav className="mt-4 space-y-2">
          {ACCOUNT_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex min-h-[52px] items-center gap-4 rounded-[10px] px-4 text-[16px] font-medium transition ${
                  active
                    ? "bg-[#d7f8e2] text-[#0aa94e]"
                    : "text-white hover:bg-white/10"
                }`}
              >
                <Icon
                  className="size-6"
                  strokeWidth={1.9}
                />

                {item.label}
              </Link>
            );
          })}

          <Link
            href="/"
            className="flex min-h-[52px] items-center gap-4 rounded-[10px] px-4 text-[16px] font-medium text-white transition hover:bg-white/10"
          >
            <ExternalLink
              className="size-6"
              strokeWidth={1.9}
            />

            Login as User
          </Link>
        </nav>
      </div>
    </aside>
  );
}
