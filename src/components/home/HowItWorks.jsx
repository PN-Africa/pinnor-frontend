import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Search,
  UserRound,
} from "lucide-react";

const STEPS = [
  {
    number: "1",
    icon: Search,
    title: "Search & Browse",
    description: "Find healthcare facilities or services",
  },
  {
    number: "2",
    icon: CalendarDays,
    title: "View Availability",
    description: "Check available appointment slots",
  },
  {
    number: "3",
    icon: Clock3,
    title: "Select Appointment",
    description: "Choose preferred date and time",
  },
  {
    number: "4",
    icon: UserRound,
    title: "Provide Information",
    description: "Fill in the required booking details",
  },
  {
    number: "5",
    icon: CheckCircle2,
    title: "Confirmation",
    description: "Your booking appointment is confirmed",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#f9dfda] py-14 sm:py-16 lg:py-20">
      <div className="site-frame">
        {/* Heading */}
        <div>
          <span className="inline-flex rounded-full border border-[#8ed5a8] bg-white px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#0cad4a]">
            Simple Steps
          </span>

          <h2 className="mt-5 text-[32px] font-bold leading-tight text-black sm:text-[38px]">
            How Pinnor Works
          </h2>

          <p className="mt-2 text-[16px] text-[#686868] sm:text-[17px]">
            Get the care you need in just a few simple steps
          </p>
        </div>

        {/* Steps */}
        <div className="mt-9 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="relative h-full"
              >
                <article className="relative flex h-full min-h-[215px] flex-col rounded-[18px] border border-white bg-white px-5 pb-6 pt-5 shadow-[0_3px_10px_rgba(0,0,0,0.06)]">
                  {/* Step number */}
                  <div className="absolute left-4 top-4 flex size-8 items-center justify-center rounded-full bg-[#b9efcb] text-[14px] font-bold text-[#087f38]">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="mt-8 flex justify-center">
                    <div className="flex size-[50px] items-center justify-center rounded-full bg-[#dcf8e7] text-[#0cad4a]">
                      <Icon
                        className="size-[22px]"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Text */}
                  <h3 className="mt-5 text-center text-[16px] font-bold leading-tight text-black">
                    {step.title}
                  </h3>

                  <p className="mx-auto mt-2 max-w-[185px] text-center text-[14px] leading-5 text-[#686868]">
                    {step.description}
                  </p>
                </article>

                {/* Desktop arrow */}
                {index !== STEPS.length - 1 && (
                  <ChevronRight
                    aria-hidden="true"
                    strokeWidth={1.6}
                    className="absolute -right-[11px] top-1/2 z-20 hidden size-[14px] -translate-y-1/2 text-[#555] lg:block"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
