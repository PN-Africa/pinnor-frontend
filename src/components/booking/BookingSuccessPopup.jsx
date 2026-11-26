"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  CheckCircle2,
  ClipboardCopy,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

export default function BookingSuccessPopup() {
  const { booking, ready } = useBooking();

  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const backendReference =
    booking?.backendReference || "";

  const reference =
    backendReference ||
    booking?.reference ||
    "";

  const isConfirmed =
    ready &&
    booking?.status === "confirmed" &&
    booking?.backendConfirmed === true &&
    Boolean(reference);

  const hasBackendReference =
    Boolean(backendReference);

  const closePopup = useCallback(() => {
    if (reference) {
      try {
        sessionStorage.setItem(
          `pinnor-success-seen-${reference}`,
          "true"
        );
      } catch {
        // Browser storage may be unavailable.
      }
    }

    setVisible(false);
  }, [reference]);

  useEffect(() => {
    if (!isConfirmed) {
      setVisible(false);
      return;
    }

    const key =
      `pinnor-success-seen-${reference}`;

    try {
      setVisible(
        sessionStorage.getItem(key) !== "true"
      );
    } catch {
      setVisible(true);
    }

    setCopied(false);
  }, [isConfirmed, reference]);

  useEffect(() => {
    if (!visible) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        closePopup();
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [visible, closePopup]);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (
    !ready ||
    !visible ||
    !isConfirmed
  ) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/55 px-4 py-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-success-title"
        className="w-full max-w-[470px] rounded-[22px] bg-white px-6 py-8 shadow-2xl sm:px-9"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex size-[76px] items-center justify-center rounded-full bg-[#d9f7e4]">
            <CheckCircle2
              className="size-[43px] text-[#0cad4a]"
              strokeWidth={1.8}
            />
          </div>

          <h2
            id="booking-success-title"
            className="mt-5 text-[25px] font-bold leading-tight text-[#171717]"
          >
            Appointment Booked Successfully!
          </h2>

          <p className="mt-3 text-[14px] leading-6 text-[#666]">
            Your appointment has been confirmed.
            Please keep your booking details safe.
          </p>
        </div>

        {/* BOOKING REFERENCE */}
        <div className="mt-6 rounded-[12px] border border-[#b8dfc5] bg-[#f0faf4] p-5 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-[#52725f]">
            {hasBackendReference
              ? "Your Booking Reference"
              : "Your Local Tracking Code"}
          </p>

          <p className="mt-2 break-all text-[22px] font-bold tracking-wide text-[#0cad4a]">
            {reference}
          </p>

          <button
            type="button"
            onClick={copyReference}
            className="mt-4 inline-flex min-h-[43px] items-center justify-center gap-2 rounded-[10px] border border-[#0cad4a] bg-white px-5 text-[14px] font-semibold text-[#0cad4a] transition hover:bg-[#e6f7ed]"
          >
            <ClipboardCopy className="size-4" />

            {copied
              ? "Reference Copied!"
              : "Copy Reference"}
          </button>
        </div>

        {/* IMPORTANT NOTICE */}
        <div className="mt-5 flex items-start gap-3 rounded-[10px] bg-[#fff8e9] p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#ad791a]" />

          <p className="text-[13px] leading-5 text-[#795d28]">
            <strong>Important:</strong>{" "}
            {hasBackendReference
              ? "Keep this booking reference safe. You may need it to find your appointment when accessing Pinnor as a guest."
              : "Keep your appointment details safe. This local tracking code is not a backend guest booking lookup reference."}
          </p>
        </div>

        {/* VIEW APPOINTMENT DETAILS */}
        <button
          type="button"
          onClick={closePopup}
          className="mt-6 flex min-h-[53px] w-full items-center justify-center gap-3 rounded-[13px] bg-[#0cad4a] px-5 text-[15px] font-semibold text-white transition hover:bg-[#099a42]"
        >
          View Appointment Details
          <ArrowRight className="size-5" />
        </button>
      </div>
    </div>
  );
}
