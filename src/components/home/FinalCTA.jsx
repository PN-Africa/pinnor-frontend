import Link from "next/link";

export default function FinalCTA() {
  return (
    <section className="w-full overflow-hidden bg-[#a8edc0]">
      <div className="grid w-full lg:grid-cols-2">
        {/* Left content */}
        <div className="flex min-h-[380px] flex-col justify-center bg-[#a8edc0] px-6 py-14 sm:px-10 lg:px-[90px] lg:py-16">
          <span className="w-fit rounded-full border border-[#9dbea8] bg-white/70 px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0cad4a] shadow-sm">
            Ready to get started?
          </span>

          <h2 className="mt-6 max-w-[560px] text-[38px] font-bold leading-[1.12] text-black sm:text-[42px]">
            Your Health Journey
            <span className="block">Starts Here</span>
          </h2>

          <p className="mt-5 max-w-[560px] text-[17px] leading-6 text-[#6d6d6d]">
            Find a provider, book an appointment and take the first step
            towards better health today.
          </p>

          <Link
            href="/signup"
            className="mt-8 inline-flex min-h-[54px] w-fit min-w-[190px] items-center justify-center rounded-full bg-[#0cad4a] px-8 text-[17px] font-semibold text-white transition hover:bg-[#099a42]"
          >
            Register
          </Link>
        </div>

        {/* Right image */}
        <div className="min-h-[380px]">
          <img
            src="/images/mother-child.jpg"
            alt="Mother and child"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
