
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, HeartPulse } from "lucide-react";

import { useBooking } from "@/context/BookingContext";

const REVIEW_SELECTION_PATH = "/bookings/review-selection";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};


function getBookingParams() {
  if (typeof window === "undefined") {
    return { source: "", returnTo: "" };
  }

  const params = new URLSearchParams(
    window.location.search
  );

  const source = params.get("source") || "";
  const returnTo = params.get("returnTo") || "";
  const next = params.get("next") || "";

  const isBookingFlow =
    (source === "booking" &&
      returnTo === REVIEW_SELECTION_PATH) ||
    next === REVIEW_SELECTION_PATH;

  return {
    source: isBookingFlow ? "booking" : "",
    returnTo: isBookingFlow
      ? REVIEW_SELECTION_PATH
      : "",
  };
}

function getLocalPhone(phone = "") {
  const digits = String(phone).replace(/\D/g, "");

  if (digits.startsWith("234")) {
    return digits.slice(3).replace(/^0/, "");
  }

  return digits.replace(/^0/, "");
}

function isValidNigerianPhone(phone) {
  return /^[789][01]\d{8}$/.test(
    getLocalPhone(phone)
  );
}


export default function CreateAccountForm() {
  const {
    booking,
    ready: bookingReady,
  } = useBooking();

  const [formData, setFormData] = useState(EMPTY_FORM);

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [bookingFlow, setBookingFlow] = useState(false);
  const [authQuery, setAuthQuery] = useState("");
  const router = useRouter();


  useEffect(() => {
    if (!bookingReady || initialized) {
      return;
    }

    const { source, returnTo } = getBookingParams();

    const fromBooking =
      source === "booking" &&
      returnTo === REVIEW_SELECTION_PATH;

    setBookingFlow(fromBooking);

    if (fromBooking) {
      const query = new URLSearchParams({
        source: "booking",
        returnTo: REVIEW_SELECTION_PATH,
      });

      setAuthQuery(query.toString());

      if (booking?.patient) {
        setFormData((current) => ({
          ...current,
          fullName: booking.patient.fullName || "",
          email: booking.patient.email || "",
          phone: getLocalPhone(
            booking.patient.phone || ""
          ),
        }));
      }
    }

    setInitialized(true);
  }, [bookingReady, initialized, booking]);


  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  function handlePhoneChange(event) {
    const digits = event.target.value
      .replace(/\D/g, "")
      .slice(0, 13);

    setFormData((current) => ({
      ...current,
      phone: digits,
    }));

    setError("");
    setSuccess("");
  }



  async function handleSubmit(event) {
    event.preventDefault();

    if (!initialized || !bookingReady || submitting) {
      return;
    }

    setError("");
    setSuccess("");

    const fullName = formData.fullName.trim();

    const email = formData.email
      .trim()
      .toLowerCase();

    const localPhone = getLocalPhone(formData.phone);

    // VALIDATE NAME
    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    // VALIDATE EMAIL
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // VALIDATE NIGERIAN PHONE NUMBER
    if (!isValidNigerianPhone(localPhone)) {
      setError(
        "Enter a valid Nigerian mobile number."
      );
      return;
    }

    // VALIDATE PASSWORD
    if (formData.password.length < 8) {
      setError(
        "Your password must contain at least 8 characters."
      );
      return;
    }

    // CONFIRM PASSWORD
    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          phone: `+234${localPhone}`,
          password: formData.password,
        }),
        cache: "no-store",
      });

      let result;

      try {
        result = await response.json();
      } catch {
        setError(
          "The registration service returned an unexpected response."
        );
        return;
      }


      if (
        !response.ok ||
        result?.success !== true
      ) {
        setError(
          result?.error ||
            "Unable to create your account. Please try again."
        );
        return;
      }

      try {
        sessionStorage.setItem(
          "pinnor-signup",
          JSON.stringify({
            email,
            fullName,
            phone: `+234${localPhone}`,
            pendingEmailVerification: true,
          })
        );
      } catch {
        setSuccess(
          "Registration succeeded, but this browser could not save your email for verification. Please enable session storage and refresh."
        );
        return;
      }

      // Do not keep the password in React state.
      setFormData((current) => ({
        ...current,
        password: "",
        confirmPassword: "",
      }));

      // Keep the original booking destination.
      router.push(
        authQuery
          ? `/verify-email?${authQuery}`
          : "/verify-email"
      );
    } catch {
      setError(
        "Unable to create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }



  function handleGoogleSignIn() {
    setError(
      "Google sign-in is not connected yet."
    );
    setSuccess("");
  }

  const loginHref = authQuery
    ? `/login?${authQuery}`
    : "/login";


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

            {/* HEADING */}
            <div className="mt-14">
              <h1 className="text-[34px] font-bold tracking-[-1px] text-black sm:text-[38px]">
                Create your account
              </h1>

              <p className="mt-2 text-[17px] text-[#64646c]">
                Create your account and book your care.
              </p>

              {bookingFlow && (
                <p className="mt-3 text-[14px] font-medium text-[#07863a]">
                  Your appointment selection is saved.
                  Continue registration to return to your
                  booking.
                </p>
              )}
            </div>

            {/* SIGNUP FORM */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Full name
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="eg aderibigbe sarah"
                  className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="eg you@email.com"
                  className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                />
              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Phone number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  placeholder="eg 08012345678"
                  className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={
                      showPassword ? "text" : "password"
                    }
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="create password"
                    className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 pr-12 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (current) => !current
                      )
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#454545]"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="confirm password"
                    className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 pr-12 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (current) => !current
                      )
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#454545]"
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
                >
                  {error}
                </p>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <p
                  role="status"
                  className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-[14px] leading-6 text-green-800"
                >
                  {success}
                </p>
              )}

              {/* CREATE ACCOUNT */}
              <button
                type="submit"
                disabled={
                  !initialized ||
                  !bookingReady ||
                  submitting
                }
                className="flex h-[58px] w-full items-center justify-center rounded-[9px] bg-[#0cad4a] text-[17px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Creating account..."
                  : "Create Account"}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="my-6 flex items-center gap-5">
              <div className="h-px flex-1 bg-[#d6d6d6]" />

              <span className="text-[15px] text-[#656565]">
                or
              </span>

              <div className="h-px flex-1 bg-[#d6d6d6]" />
            </div>

            {/* GOOGLE SIGN IN */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="flex h-[58px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#a8a8a8] bg-white text-[17px] font-semibold text-[#242424] transition hover:bg-[#fafafa]"
            >
              <span className="text-[20px] font-bold text-[#4285F4]">
                G
              </span>

              Sign in with Google
            </button>

            {/* SIGN IN LINK */}
            <p className="mt-5 text-center text-[14px] text-[#555]">
              Already have an account?{" "}

              <Link
                href={loginHref}
                className="font-medium text-[#07863a] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
