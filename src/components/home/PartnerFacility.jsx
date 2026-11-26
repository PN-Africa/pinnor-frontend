import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PartnerFacility() {
  return (
    <section
      id="royal-medical-centre"
      className="w-full overflow-hidden bg-[#a8edc0]"
    >
      <div className="grid w-full lg:grid-cols-2">
        {/* Left content */}
        <div className="flex min-h-[380px] flex-col justify-center bg-[#a8edc0] px-6 py-14 sm:px-10 lg:px-[90px] lg:py-16">
          <span className="w-fit rounded-full border border-[#9bcdaa] bg-white/75 px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0cad4a]">
            Our Partner Facility
          </span>

          <h2 className="mt-6 text-[34px] font-bold leading-tight text-black sm:text-[38px]">
            Royal Medical Centre
          </h2>

          <p className="mt-4 max-w-[470px] text-[16px] leading-6 text-[#5f5f5f]">
            Get care from our trusted partner with a team of experienced
            professionals.
          </p>

          <Link
            href="/find-care#our-services"
            className="mt-7 inline-flex min-h-[50px] w-fit items-center gap-4 rounded-full border border-[#5d9f73] px-6 font-semibold text-black transition hover:bg-white/30"
          >
            Learn more about the facility
            <ArrowRight className="size-5" />
          </Link>
        </div>

        {/* Right image */}
        <div className="min-h-[380px]">
          <img
            src="/images/find-care/facility-hero.jpg"
            alt="Royal Medical Centre"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
