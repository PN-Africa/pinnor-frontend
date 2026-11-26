import { Quote, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Easter A.",
    location: "Lagos, Nigeria",
    image: "/images/testimonial-easter.jpg",
    quote:
      "Booking my appointment on Pinnor was so easy and fast. I didn’t have to wait for hours at the clinic. Highly recommend",
  },
  {
    name: "Daniel K.",
    location: "Abuja, Nigeria",
    image: "/images/testimonial-daniel.jpg",
    quote:
      "The platform is simple to use and the available slots are always up to date. Great experience!",
  },
  {
    name: "Emmanuel P.",
    location: "Cross-Rivers, Nigeria",
    image: "/images/testimonial-emmanuel.jpg",
    quote:
      "The professionals and services being rendered on the platform is top notch. Impressive!",
  },
  {
    name: "Ngozi M.",
    location: "Port Harcourt, Nigeria",
    image: "/images/testimonial-ngozi.jpg",
    quote:
      "I found a specialist for my child within minutes, Pinnor has made healthcare so much easier for our family.",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-[#f9dfda] py-14 sm:py-16 lg:py-20">
      <div className="site-frame">
        {/* Heading */}
        <div>
          <h2 className="text-[36px] font-bold leading-[1.12] tracking-[-0.5px] text-black sm:text-[42px]">
            Real Stories. Better Care
          </h2>

          <p className="mt-4 max-w-[560px] text-[16px] leading-6 text-[#686868] sm:text-[17px]">
            Join thousands of happy patients who trust Pinnor for their
            healthcare needs.
          </p>
        </div>

        {/* Testimonials */}
        <div className="mt-9 grid gap-6 lg:grid-cols-2">
          {TESTIMONIALS.map((testimonial) => (
            <article
              key={testimonial.name}
              className="grid min-h-[220px] gap-5 rounded-[22px] bg-white p-5 shadow-[0_3px_10px_rgba(0,0,0,0.05)] sm:grid-cols-[120px_1fr] sm:p-6"
            >
              {/* Patient photo */}
              <div className="flex justify-center sm:justify-start">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="size-[110px] rounded-full object-cover sm:size-[118px]"
                />
              </div>

              {/* Content */}
              <div className="flex min-w-0 flex-col">
                <div className="relative flex-1 pr-6">
                  {/* Opening quote */}
                  <Quote
                    className="absolute -left-1 -top-1 size-7 rotate-180 text-[#696969]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                  <p className="pl-8 pr-4 text-[16px] leading-6 text-[#626262] sm:text-[17px]">
                    {testimonial.quote}
                  </p>

                  {/* Closing quote */}
                  <Quote
                    className="absolute -bottom-1 right-0 size-7 text-[#696969]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </div>

                {/* Patient */}
                <div className="mt-5">
                  <h3 className="text-[17px] font-bold text-[#333]">
                    {testimonial.name}
                  </h3>

                  <p className="mt-1 text-[15px] text-[#6d6d6d]">
                    {testimonial.location}
                  </p>

                  <div className="mt-3 flex gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className="size-[18px] fill-[#ffd233] text-[#ffd233]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
