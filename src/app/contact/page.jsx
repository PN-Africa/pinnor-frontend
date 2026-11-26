
"use client";

import { useState } from "react";

import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Mail,
  MapPin,
  MessageCircleMore,
  PhoneCall,
} from "lucide-react";

const CONTACT_INFO = [
  {
    title: "Our Location",
    line1: "Lagos Nigeria",
    line2: "(Royal Medical Centre-",
    line3: "Partner Facility)",
    icon: MapPin,
  },
  {
    title: "Phone",
    line1: "+234 801 234 5678",
    line2: "Our hotline available 24/7",
    icon: PhoneCall,
  },
  {
    title: "Email",
    line1: "Support@pinnor.com",
    line2: "We will respond within 24 hours",
    icon: Mail,
  },
  {
    title: "Working Hours",
    line1: "Weekdays & Weekends",
    line2: "Mon-Fri, 8:00 AM - 6:PM",
    icon: Clock3,
  },
];

const SUBJECT_OPTIONS = [
  "Appointment Enquiry",
  "Booking Assistance",
  "Reschedule or Cancellation",
  "Technical Support",
  "General Enquiry",
  "Other",
];

const FAQS = [
  {
    question: "Can I reschedule or cancel my appointment?",
    answer:
      "Appointment changes will be available through Pinnor once booking management is connected to the healthcare provider's backend. For now, contact the support team for assistance.",
  },
  {
    question: "Is my information secure?",
    answer:
      "Pinnor is being developed with patient privacy in mind. The current booking prototype uses browser-session storage. Production data protection and secure server-side handling will be implemented before live patient bookings are enabled.",
  },
  {
    question: "How do I book an appointment?",
    answer:
      "Select Book Appointment, choose a healthcare department and doctor, pick an available date and time, enter your details, and review your booking. Live appointment reservations will be enabled when the backend is connected.",
  },
  {
    question: "How do I get support if I face an issue?",
    answer:
      "Use the contact details displayed on this page or complete the enquiry form. The form is currently a demonstration and will accept real enquiries once the support service is connected.",
  },
];

const EMPTY_FORM = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
};

function ContactInfoItem({ item, index }) {
  const Icon = item.icon;

  return (
    <div
      className={`flex min-w-0 gap-3 px-4 py-5 sm:px-5 lg:px-6 ${
        index !== 0
          ? "border-t border-[#b8c8be] sm:border-t-0 sm:border-l"
          : ""
      }`}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#c4e8d0] bg-[#d5f5e1] text-[#0cad4a] shadow-[inset_0_2px_3px_rgba(0,0,0,0.1)]">
        <Icon className="size-[19px]" strokeWidth={1.8} />
      </div>

      <div className="min-w-0 pt-1">
        <h3 className="text-[13px] font-bold text-[#191919]">
          {item.title}
        </h3>

        <p className="mt-1 break-words text-[12px] leading-[1.4] text-[#6b6b6b]">
          {item.line1}
          {item.line2 && (
            <>
              <span className="block">{item.line2}</span>
              {item.line3 && (
                <span className="block">{item.line3}</span>
              )}
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function ContactForm() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    if (submitted) setSubmitted(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const valid =
      formData.fullName.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      ) &&
      formData.subject &&
      formData.message.trim();

    if (!valid) return;

    // Frontend-only validation.
    // Replace with a real API request after backend integration.
    setSubmitted(true);
  }

  const labelClass =
    "mb-2 block text-[14px] font-semibold text-[#272727]";

  const inputClass =
    "min-h-[47px] w-full rounded-[8px] border border-[#a7a7a7] bg-white px-3 text-[14px] text-[#292929] outline-none transition placeholder:text-[#999] focus:border-[#0cad4a] focus:ring-1 focus:ring-[#0cad4a]";

  return (
    <section className="rounded-[13px] border border-[#a8a8a8] bg-white px-5 pb-4 pt-5 sm:px-6">
      <h2 className="text-[24px] font-bold leading-tight text-[#3b3b3b] sm:text-[27px]">
        Send Us a Message
      </h2>

      <p className="mt-1 text-[14px] leading-6 text-[#777]">
        Fill in the form below and we will get back to you
        shortly.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="contactFullName" className={labelClass}>
            Full Name<span className="text-[#0cad4a]">*</span>
          </label>

          <input
            id="contactFullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="contactEmail" className={labelClass}>
            Email Address<span className="text-[#0cad4a]">*</span>
          </label>

          <input
            id="contactEmail"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="contactSubject" className={labelClass}>
            Subject<span className="text-[#0cad4a]">*</span>
          </label>

          <div className="relative">
            <select
              id="contactSubject"
              name="subject"
              required
              value={formData.subject}
              onChange={handleChange}
              className={`${inputClass} appearance-none pr-10 ${
                !formData.subject ? "text-[#999]" : ""
              }`}
            >
              <option value="">Select a subject</option>

              {SUBJECT_OPTIONS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>

            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777]"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contactMessage" className={labelClass}>
            Message<span className="text-[#0cad4a]">*</span>
          </label>

          <textarea
            id="contactMessage"
            name="message"
            required
            rows={5}
            value={formData.message}
            onChange={handleChange}
            placeholder="Type your message here........."
            className={`${inputClass} min-h-[116px] resize-y py-3`}
          />
        </div>

        {submitted && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-[#a0dcb5] bg-[#edfff3] px-3 py-3 text-[13px] text-[#257747]"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>
              Your form is complete, but it has not been sent.
              Message delivery will be available when
              support integration is connected.
            </span>
          </div>
        )}

        <button
          type="submit"
          className="flex min-h-[43px] w-full items-center justify-center gap-3 rounded-[10px] bg-[#0cad4a] px-5 text-[14px] font-semibold text-white transition hover:bg-[#099b42] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0cad4a]"
        >
          Send Message
          <ArrowRight className="size-4" />
        </button>
      </form>
    </section>
  );
}

function ImmediateSupport() {
  return (
    <section className="flex min-h-[495px] flex-col items-center justify-between overflow-hidden rounded-[13px] border border-[#a8a8a8] bg-white px-6 pb-12 pt-5 text-center lg:min-h-full">
      <div className="relative mx-auto flex h-[265px] w-full max-w-[360px] items-center justify-center">
        <svg
          viewBox="0 0 340 260"
          className="absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M153 10C194 9 234 32 268 63C300 92 327 125 334 162C343 200 307 207 266 209C235 211 232 252 200 244C169 237 166 207 140 189C106 166 55 190 23 175C-9 161 18 105 43 65C68 26 103 13 153 10Z"
            fill="#E8FFF3"
          />
        </svg>

        <div className="relative flex size-[100px] items-center justify-center text-[#0cad4a]">
          <MessageCircleMore
            className="size-[90px]"
            fill="#0cad4a"
            stroke="#0cad4a"
            strokeWidth={1.4}
          />

          <div className="absolute flex items-center gap-[6px]">
            <span className="size-[9px] rounded-full bg-white" />
            <span className="size-[9px] rounded-full bg-white" />
            <span className="size-[9px] rounded-full bg-white" />
          </div>
        </div>
      </div>

      <div className="mb-2">
        <h2 className="text-[25px] font-bold leading-tight text-[#3c3c3c] sm:text-[29px]">
          Need immediate support?
        </h2>

        <p className="mx-auto mt-3 max-w-[265px] text-[15px] leading-5 text-[#777]">
          For urgent matters, you can
          reach us through call
        </p>
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="mt-7 pb-7">
      <h2 className="text-[25px] font-bold text-[#3c3c3c] sm:text-[28px]">
        Frequently Asked Questions
      </h2>

      <p className="mt-1 text-[14px] text-[#777] sm:text-[15px]">
        Quick answers to common questions.
      </p>

      <div className="mt-4 space-y-4">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <div
              key={faq.question}
              className="overflow-hidden rounded-[9px] border border-[#aaa] bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                onClick={() =>
                  setOpenIndex(isOpen ? null : index)
                }
                className="flex min-h-[53px] w-full items-center justify-between gap-4 px-4 py-3 text-left text-[14px] font-medium text-[#343434] transition hover:bg-[#f7fbf8]"
              >
                <span>{faq.question}</span>

                <ChevronDown
                  className={`size-4 shrink-0 text-[#6f6f6f] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                id={`faq-answer-${index}`}
                hidden={!isOpen}
                className="border-t border-[#e1e1e1] px-4 py-4"
              >
                <p className="text-[14px] leading-6 text-[#666]">
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function ContactContent() {
  return (
    <div className="bg-white">
      {/* HERO */}
      <section className="site-frame pb-5 pt-5 sm:pt-6">
        <div className="grid items-center gap-8 lg:grid-cols-[0.96fr_1.04fr] lg:gap-12">
          <div className="py-8 sm:py-11">
            <p className="text-[15px] font-medium text-[#0cad4a]">
              Contact Us
            </p>

            <h1 className="mt-4 text-[35px] font-bold leading-tight tracking-[-0.5px] text-[#111] sm:text-[42px]">
              We Are Here to Help
            </h1>

            <p className="mt-5 max-w-[470px] text-[15px] leading-[1.4] text-[#303030] sm:text-[16px]">
              Have a question, need support or want to learn
              more about Pinnor? Our team is ready to assist
              you.
            </p>
          </div>

          <div className="overflow-hidden bg-[#def3f3]">
            <img
              src="/images/contact/contact-hero.jpg"
              alt="Medical equipment including a stethoscope"
              className="h-[260px] w-full object-cover object-center sm:h-[300px] lg:h-[310px]"
            />
          </div>
        </div>
      </section>

      {/* CONTACT INFORMATION */}
      <section className="site-frame pb-5">
        <div className="grid overflow-hidden rounded-[12px] bg-[#ebfff5] sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_INFO.map((item, index) => (
            <ContactInfoItem
              key={item.title}
              item={item}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* FORM AND SUPPORT CARD */}
      <section className="site-frame mt-1">
        <div className="grid items-stretch gap-8 lg:grid-cols-[1.07fr_0.93fr] lg:gap-12">
          <ContactForm />
          <ImmediateSupport />
        </div>

        <FAQSection />
      </section>
    </div>
  );
}
