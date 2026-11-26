import {
  CalendarCheck,
  HeartHandshake,
  ShieldCheck,
  TicketCheck,
} from "lucide-react";

const BENEFITS = [
  {
    icon: CalendarCheck,
    title: "Quick & Easy Booking",
    description: "Book in minutes, not hours",
    iconBg: "bg-[#f8c7e6]",
    iconColor: "text-[#c21f78]",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Providers",
    description: "Verified and reliable healthcare professionals.",
    iconBg: "bg-[#d7f5df]",
    iconColor: "text-[#0cad4a]",
  },
  {
    icon: HeartHandshake,
    title: "Access Anywhere",
    description: "Book from your phone, tablet or computer",
    iconBg: "bg-[#ffe0ac]",
    iconColor: "text-[#c67a00]",
  },
  {
    icon: TicketCheck,
    title: "Better Healthcare Experience",
    description: "Less waiting, more time for what matters.",
    iconBg: "bg-[#d7dbff]",
    iconColor: "text-[#283bd0]",
  },
];

export default function WhyPinnor() {
  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="site-frame">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center xl:gap-16">
          {/* Left content */}
          <div className="max-w-[600px]">
            <span className="inline-flex rounded-full border border-[#dcebe1] bg-[#f1f8f3] px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0cad4a]">
              Why Pinnor
            </span>

            <h2 className="mt-6 text-[36px] font-bold leading-[1.1] tracking-[-0.6px] text-black sm:text-[42px]">
              Convenient. Reliable.
              <span className="block">Patient Centered.</span>
            </h2>

            <p className="mt-4 max-w-[520px] text-[16px] leading-6 text-[#686868] sm:text-[17px]">
              We make it easy to find and book healthcare appointments,
              so you can focus on what matters most - your health.
            </p>

            {/* Benefits */}
            <div className="mt-9 grid gap-x-12 gap-y-9 sm:grid-cols-2">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div
                    key={benefit.title}
                    className="max-w-[240px]"
                  >
                    <div
                      className={`flex size-[52px] items-center justify-center rounded-full ${benefit.iconBg}`}
                    >
                      <Icon
                        className={`size-6 ${benefit.iconColor}`}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="mt-4 text-[17px] font-bold leading-5 text-black">
                      {benefit.title}
                    </h3>

                    <p className="mt-2 text-[15px] leading-5 text-[#6d6d6d]">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right image */}
          <div className="flex items-center justify-center lg:justify-end">
            <img
              src="/images/pinnor-laptop.jpg"
              alt="Pinnor healthcare platform displayed on a laptop"
              className="w-full max-w-[690px] object-contain lg:scale-[1.03]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
