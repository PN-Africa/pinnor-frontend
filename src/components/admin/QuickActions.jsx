import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  Stethoscope,
  UserRoundPlus,
} from "lucide-react";

const ACTIONS = [
  {
    title: "Add Provider / Facility",
    description: "Create a new provider or facility",
    href: "/admin/providers/new",
    icon: UserRoundPlus,
    iconWrap: "bg-[#ffe1aa]",
    iconColor: "text-[#c48012]",
  },
  {
    title: "Add Service",
    description: "Assign services to an existing provider",
    href: "/admin/providers/select?mode=service",
    icon: Stethoscope,
    iconWrap: "bg-[#d7f6e4]",
    iconColor: "text-[#0cad4a]",
  },
  {
    title: "Add Availability",
    description: "Set available appointment dates and times",
    href: "/admin/providers/select?mode=availability",
    icon: CalendarPlus,
    iconWrap: "bg-[#ffd6ed]",
    iconColor: "text-[#c13b8a]",
  },
];

export default function QuickActions() {
  return (
    <section className="rounded-[18px] border border-[#d2d2d2] bg-white p-5">
      <h2 className="text-[23px] font-bold text-black">
        Quick Actions
      </h2>

      <div className="mt-5">
        {ACTIONS.map((action, index) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              href={action.href}
              className={`flex items-center gap-4 py-5 ${
                index !== ACTIONS.length - 1
                  ? "border-b border-[#c8c8c8]"
                  : ""
              }`}
            >
              <div
                className={`flex size-[58px] shrink-0 items-center justify-center rounded-[15px] ${action.iconWrap}`}
              >
                <Icon
                  className={`size-6 ${action.iconColor}`}
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[16px] font-bold text-[#333]">
                  {action.title}
                </h3>

                <p className="mt-1 text-[14px] leading-5 text-[#777]">
                  {action.description}
                </p>
              </div>

              <ArrowRight
                className="size-5 shrink-0 text-[#666]"
                strokeWidth={1.7}
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
