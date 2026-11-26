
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
// PRESERVE THE PATIENT'S BOOKING FLOW
// ============================================================

function getAuthenticationParams() {
  if (typeof window === "undefined") return "";

  const params = new URLSearchParams(
    window.location.search
  );

  if (
    params.get("source") !== "booking" ||
    params.get("returnTo") !== REVIEW_SELECTION_PATH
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
// VERIFY EMAIL
// ============================================================

export default function VerifyEmailForm() {
  const router = useRouter();
  const inputsRef = useRef([]);

  const [email, setEmail] = useState("");
  const [code, setCode] = useState([...EMPTY_CODE]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [authQuery, setAuthQuery] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // ==========================================================
  // RESTORE EMAIL AFTER SUCCESSFUL REGISTRATION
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

  // ==========================================================
  // OTP INPUT HANDLING
  // ==========================================================

  function handleChange(index, value) {
    const digit = value
      .replace(/\D/g, "")
      .slice(-1);

    setCode((current) => {
      const updated = [...current];
      updated[index] = digit;
      return updated;
    });

    setError("");
    setMessage("");

    if (digit && index < OTP_LENGTH - 1) {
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

      inputsRef.current[index - 1]?.focus();
      inputsRef.current[index - 1]?.select();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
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
    setMessage("");

    inputsRef.current[
      Math.min(pasted.length, OTP_LENGTH - 1)
    ]?.focus();
  }

  // ==========================================================
  // VERIFY REAL OTP THROUGH KELVIN'S BACKEND
  // ==========================================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (!initialized || verifying) return;

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setError(
        "Your registration email was not found. Please return to Create Account."
      );
      return;
    }

    const token = code.join("");

    if (!/^\d{8}$/.test(token)) {
  setError(
    "Please enter the complete eight-digit verification code."
  );
  return;
}
    setVerifying(true);
    setError("");
    setMessage("");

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
            email,
            token,
          }),
          cache: "no-store",
        }
      );

      let result;

      try {
        result = await response.json();
      } catch {
        setError(
          "The verification service returned an unexpected response."
        );
        return;
      }

      if (
        !response.ok ||
        result?.success !== true
      ) {
        setError(
          result?.error ||
            "Verification failed. Check your code and try again."
        );
        return;
      }

      // Kelvin's backend has accepted the OTP.
      // This is email verification, not automatic login.
      try {
        sessionStorage.removeItem("pinnor-signup");
      } catch {
        // Nothing sensitive must be retained here.
      }

      setCode([...EMPTY_CODE]);

      // Continue to login. Real patient login
      // will be integrated separately.
      router.replace(
        withQuery("/login", authQuery)
      );
    } catch {
      setError(
        "Unable to contact the verification service. Please try again."
      );
    } finally {
      setVerifying(false);
    }
  }

  const signupHref = withQuery(
    "/signup",
    authQuery
  );

  // ==========================================================
  // USER INTERFACE
  // ==========================================================

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-56px)] max-w-[1440px] overflow-hidden lg:grid-cols-[1.12fr_0.88fr]">

        {/* LEFT IMAGE */}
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

            {/* LOGO */}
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

            {/* BACK */}
            <Link
              href={signupHref}
              className="mt-20 inline-flex items-center gap-3 text-[16px] text-[#555]"
            >
              <ArrowLeft className="size-5" />
              Back to details
            </Link>

            {/* VERIFICATION ICON */}
            <div className="mt-8 flex size-14 items-center justify-center rounded-[14px] bg-[#f0f8f3] text-[#0cad4a]">
              <MailCheck className="size-7" />
            </div>

            {/* HEADING */}
            <div className="mt-5">
              <h1 className="text-[34px] font-bold tracking-[-1px] text-black sm:text-[38px]">
                Verify your email
              </h1>

              <p className="mt-3 text-[17px] leading-7 text-[#686868]">
                Enter the eight-digit verification code
                sent to{" "}
                <span className="font-semibold text-[#4a4a4a]">
                  {email || "your email address"}
                </span>
                . Use the code from your actual
                registration email.
              </p>
            </div>

            {/* VERIFICATION INFORMATION */}
            <div className="mt-5 rounded-[12px] border border-[#aad9b9] bg-[#effbf3] px-4 py-3">
              <p className="text-[14px] font-semibold text-[#07863a]">
                Email verification
              </p>

              <p className="mt-1 text-[14px] leading-6 text-[#4f6858]">
                Check your inbox and spam folder for
                your Pinnor verification code.
                Your code will be checked securely
                against the backend.
              </p>
            </div>

            {/* MISSING EMAIL */}
            {initialized && !email && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                No pending registration was found
                in this browser. Please create
                your account first.
              </div>
            )}

            {/* VERIFICATION FORM */}
            <form
              onSubmit={handleSubmit}
              className="mt-8"
            >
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
                    pattern="[0-9]*"
                    autoComplete={
                      index === 0
                        ? "one-time-code"
                        : "off"
                    }
                    maxLength={1}
                    disabled={verifying}
                    value={digit}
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

              {error && (
                <p
                  role="alert"
                  className="mt-4 text-sm font-medium text-red-600"
                >
                  {error}
                </p>
              )}

              {message && (
                <p
                  role="status"
                  className="mt-4 text-sm font-medium text-[#07863a]"
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={
                  !initialized ||
                  !email ||
                  verifying
                }
                className="mt-8 flex h-[58px] w-full items-center justify-center rounded-[9px] bg-[#0cad4a] text-[17px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying
                  ? "Verifying code..."
                  : "Verify Email"}
              </button>
            </form>

            {/* RESEND INFORMATION */}
            <div className="mt-10 rounded-[22px] border border-[#b6b6b6] p-5 sm:p-6">
              <h2 className="text-[19px] font-bold text-[#4c4c4c]">
                Didn&apos;t get the mail?
              </h2>

              <p className="mt-3 text-[15px] leading-6 text-[#747474]">
                Check your spam or junk folder.
                Resending verification codes will
                be available when Kelvin provides
                a supported resend endpoint.
              </p>

              <button
                type="button"
                disabled
                title="Resend API is not yet confirmed"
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
