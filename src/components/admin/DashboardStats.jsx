"use client";

import {
  CalendarDays,
  ClipboardCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import StatCard from "./StatCard";
import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";

export default function DashboardStats() {
  const {
    providers = [],
    services = [],
    availability = [],
    loading,
    errors = {},
  } = usePinnorAdminData();

  const stats = [
    {
      title: "Healthcare Providers",
      value: loading ? "—" : String(providers.length),
      change: errors.providers
        ? "Unable to load live providers"
        : "Live backend providers",
      icon: Users,
      background: "bg-[#fbf3ff]",
      iconBackground: "bg-[#f2ddff]",
      accent: "text-[#ae74cc]",
    },
    {
      title: "Services",
      value: loading ? "—" : String(services.length),
      change: errors.services
        ? "Unable to load live services"
        : "Live backend services",
      icon: Stethoscope,
      background: "bg-[#f1fff7]",
      iconBackground: "bg-[#e1f9eb]",
      accent: "text-[#67c18c]",
    },
    {
      title: "Configured Slots",
      value: loading ? "—" : String(availability.length),
      change: errors.availability
        ? "Unable to load live availability"
        : "Live backend availability records",
      icon: CalendarDays,
      background: "bg-[#fff8ef]",
      iconBackground: "bg-[#faedd7]",
      accent: "text-[#d5a252]",
    },
    {
      title: "Total Bookings",
      value: "—",
      change: "Backend bookings integration pending",
      icon: ClipboardCheck,
      background: "bg-[#fff3f9]",
      iconBackground: "bg-[#f9dfea]",
      accent: "text-[#d2769d]",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard
          key={stat.title}
          {...stat}
        />
      ))}
    </div>
  );
}
