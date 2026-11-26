
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  MailCheck,
  RefreshCw,
  HeartPulse,
} from "lucide-react";

const REVIEW_SELECTION_PATH =
  "/bookings/review-selection";

const OTP_LENGTH = 8;
const EMPTY_CODE = Array(OTP_LENGTH).fill("");

// ============================================================
// BOOKING RETURN URL
// ============================================================

function getAuthenticationParams() {
  if (typeof window === "undefined") {
    return "";
  }

  const params = new URLSearchParams(
    window.location.search
  );

  const source = params.get("source");
  const returnTo = params.get("returnTo");

  if (
    source !== "booking" ||
    returnTo !== REVIEW_SELECTION_PATH
  ) {
    return "";
  }

  return new URLSearchParams({
    source: "booking",
    returnTo: REVIEW_SELECTION_PATH,
  }).toString();
}

function withQuery(path, query) {
  return query ? `${path}?${query}` : path;
}

// ============================================================
// VERIFY EMAIL COMPONENT
// ============================================================

export default function VerifyEmailForm() {
  const router = useRouter();
  const inputsRef = useRef([]);

  const [email, setEmail] = useState("");

  const [code, setCode] = useState([
    ...EMPTY_CODE,
  ]);

  const [error, setError] = useState("");
  const [authQuery, setAuthQuery] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // ==========================================================
  // RESTORE EMAIL FROM REAL SIGNUP
  // ==========================================================

  useEffect(() => {
    setAuthQuery(getAuthenticationParams());

    try {
      const saved = sessionStorage.getItem(
        "pinnor-signup"
      );

      if (saved) {
        const data = JSON.parse(saved);

        if (
          data?.pendingEmailVerification === true &&
          typeof data.email === "string"
        ) {
          setEmail(data.email);
        }
      }
    } catch {
      setEmail("");
    }

    setInitialized(true);
  }, []);


  function handleChange(index, value) {
    const cleanedValue = value
      .replace(/\D/g, "")
      .slice(-1);

    setCode((current) => {
      const updated = [...current];
      updated[index] = cleanedValue;
      return updated;
    });

    setError("");

    if (
      cleanedValue &&
      index < OTP_LENGTH - 1
    ) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, event) {
    if (
      event.key === "Backspace" &&
      !code[index] &&
      index > 0
    ) {
      event.preventDefault();

      const previousInput =
        inputsRef.current[index - 1];

      previousInput?.focus();
      previousInput?.select();
    }

    if (
      event.key === "ArrowLeft" &&
      index > 0
    ) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    event.preventDefault();

    const updated = [...EMPTY_CODE];

    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setCode(updated);
    setError("");

    const nextIndex = Math.min(
      pasted.length,
      OTP_LENGTH - 1
    );

    inputsRef.current[nextIndex]?.focus();
  }


  async function handleSubmit(event) {
    event.preventDefault();

    if (!initialized || verifying) {
      return;
    }

    setError("");

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const verificationCode = code.join("");

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      setError(
        "Enter the email address you registered with."
      );
      return;
    }

    if (
      !new RegExp(`^\\d{${OTP_LENGTH}}$`).test(
        verificationCode
      )
    ) {
      setError(
        "Enter the complete 8-digit verification code."
      );
      return;
    }

    setVerifying(true);

    try {
      const response = await fetch(
        "/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: normalizedEmail,
            token: verificationCode,
          }),

          cache: "no-store",
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (
        !response.ok ||
        result?.success !== true
      ) {
        setError(
          result?.error ||
          "The verification code is incorrect or has expired."
        );

        return;
      }


      try {
        sessionStorage.removeItem(
          "pinnor-signup"
        );
      } catch {
        // Browser storage may be unavailable.
      }

      setCode([...EMPTY_CODE]);

      // Preserve the original booking journey.
      // Login will authenticate the patient.
      router.replace(
        withQuery("/login", authQuery)
      );
    } catch {
      setError(
        "Unable to connect to the verification service. Please try again."
      );
    } finally {
      setVerifying(false);
    }
  }


  const signupHref = withQuery(
    "/signup",
    authQuery
  );



  return (
    <main className="min-h-screen bg-white p-4 sm:p-6 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-56px)] max-w-[1440px] overflow-hidden lg:grid-cols-[1.12fr_0.88fr]">

        {/* LEFT HOSPITAL IMAGE */}
        <div className="relative hidden min-h-[760px] overflow-hidden rounded-[42px] lg:block">
          <Image
            src="/images/auth/create-account-hospital.png"
            alt="Modern healthcare facility"
            fill
            priority
            className="object-cover"
            sizes="55vw"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="flex items-center justify-center px-2 py-10 sm:px-8 lg:px-16 xl:px-24">
          <div className="w-full max-w-[520px]">

            {/* PINNOR LOGO */}
            <Link
              href="/"
              className="inline-flex items-center gap-3"
            >
              <div className="relative flex size-12 items-center justify-center">
                <HeartPulse
                  className="size-12 fill-[#0cad4a] text-[#0cad4a]"
                  strokeWidth={1.6}
                />

                <span className="absolute text-[17px] font-black text-white">
                  +
                </span>
              </div>

              <span className="text-[32px] font-bold tracking-[-1px] text-black">
                Pinnor
              </span>
            </Link>

            {/* BACK TO SIGNUP */}
            <Link
              href={signupHref}
              className="mt-20 inline-flex items-center gap-3 text-[16px] text-[#555]"
            >
              <ArrowLeft className="size-5" />
              Back to details
            </Link>

            {/* EMAIL ICON */}
            <div className="mt-8 flex size-14 items-center justify-center rounded-[14px] bg-[#f0f8f3] text-[#0cad4a]">
              <MailCheck className="size-7" />
            </div>

            {/* HEADING */}
            <div className="mt-5">
              <h1 className="text-[34px] font-bold tracking-[-1px] text-black sm:text-[38px]">
                Verify your email
              </h1>

              <p className="mt-3 text-[17px] leading-7 text-[#686868]">
                Enter the 8-digit verification code
                sent to{" "}
                <span className="font-semibold text-[#4a4a4a]">
                  {email ||
                    "your registered email address"}
                </span>
                .
              </p>
            </div>

            {/* EMAIL INPUT ONLY IF SESSION IS MISSING */}
            {initialized && !email && (
              <div className="mt-5">
                <label
                  htmlFor="verificationEmail"
                  className="mb-2 block text-[14px] font-medium text-[#333]"
                >
                  Registration email address
                </label>

                <input
                  id="verificationEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  className="h-[52px] w-full rounded-[10px] border border-[#b1b1b1] px-4 text-[14px] text-black outline-none focus:border-[#0cad4a]"
                />
              </div>
            )}

            {/* ORIGINAL GREEN INFORMATION BOX */}
            <div className="mt-5 rounded-[12px] border border-[#aad9b9] bg-[#effbf3] px-4 py-3">
              <p className="text-[14px] font-semibold text-[#07863a]">
                Email verification
              </p>

              <p className="mt-1 text-[14px] leading-6 text-[#4f6858]">
                Check your email inbox or spam
                folder for the 8-digit code sent
                during registration. Enter your
                actual code below to verify your
                account securely.
              </p>
            </div>

            {/* OTP VERIFICATION FORM */}
            <form
              onSubmit={handleSubmit}
              className="mt-8"
            >
              {/* EIGHT OTP BOXES */}
              <div
                className="grid grid-cols-8 gap-1.5 sm:gap-2"
                onPaste={handlePaste}
              >
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      inputsRef.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={
                      index === 0
                        ? "one-time-code"
                        : "off"
                    }
                    maxLength={1}
                    value={digit}
                    disabled={verifying}
                    onChange={(event) =>
                      handleChange(
                        index,
                        event.target.value
                      )
                    }
                    onKeyDown={(event) =>
                      handleKeyDown(
                        index,
                        event
                      )
                    }
                    className="aspect-square min-w-0 w-full rounded-[10px] border border-[#b1b1b1] text-center text-[18px] font-semibold text-black outline-none transition focus:border-[#0cad4a] focus:ring-2 focus:ring-[#0cad4a]/10 disabled:opacity-50 sm:rounded-[14px] sm:text-[24px]"
                    aria-label={`Verification digit ${
                      index + 1
                    }`}
                  />
                ))}
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <p
                  role="alert"
                  className="mt-4 text-sm font-medium text-red-600"
                >
                  {error}
                </p>
              )}

              {/* ORIGINAL GREEN VERIFY BUTTON */}
              <button
                type="submit"
                disabled={!initialized || verifying}
                className="mt-8 flex h-[58px] w-full items-center justify-center rounded-[9px] bg-[#0cad4a] text-[17px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying
                  ? "Verifying code..."
                  : "Verify Email"}
              </button>
            </form>

            {/* ORIGINAL RESEND CARD */}
            <div className="mt-10 rounded-[22px] border border-[#b6b6b6] p-5 sm:p-6">
              <h2 className="text-[19px] font-bold text-[#4c4c4c]">
                Didn&apos;t get the mail?
              </h2>

              <p className="mt-3 text-[15px] leading-6 text-[#747474]">
                Check your spam or junk folder.
                If you still haven&apos;t received a
                code, contact support. Code resending
                will be available when the backend
                provides a confirmed resend endpoint.
              </p>

              <button
                type="button"
                disabled
                title="Resend endpoint not yet confirmed"
                className="mt-5 inline-flex cursor-not-allowed items-center gap-3 font-medium text-[#0cad4a] opacity-50"
              >
                <RefreshCw className="size-5" />
                Resend code
              </button>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
