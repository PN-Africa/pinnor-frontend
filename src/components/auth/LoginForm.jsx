
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  HeartPulse,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";

// ============================================================
// ROUTES AND STORAGE
// ============================================================

const REVIEW_PATH = "/bookings/review-selection";
const PATIENT_DASHBOARD = "/bookings";
const ADMIN_DASHBOARD = "/admin";

const REMEMBERED_EMAIL_KEY =
  "pinnor-remembered-login-email";

// ============================================================
// AUTH HELPERS
// ============================================================

// Adjust this function if Kelvin returns the user
// object in a different location.
//
// Never grant admin access when the role is missing.
function getAuthenticatedRole(session) {
  const role =
    session?.user?.role ??
    session?.data?.user?.role ??
    session?.data?.role ??
    session?.role;

  if (typeof role !== "string") {
    return null;
  }

  return role.trim().toLowerCase();
}

// ============================================================
// LOGIN COMPONENT
// ============================================================

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    booking,
    updateBooking,
    ready: bookingReady,
  } = useBooking();

  const [loginType, setLoginType] = useState("patient");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ==========================================================
  // PRESERVE BOOKING LOGIN FLOW
  // ==========================================================

  const isBookingLogin =
    (searchParams.get("source") === "booking" &&
      searchParams.get("returnTo") === REVIEW_PATH) ||
    searchParams.get("next") === REVIEW_PATH;

  const authQuery = isBookingLogin
    ? `?${new URLSearchParams({
        source: "booking",
        returnTo: REVIEW_PATH,
      }).toString()}`
    : "";

  // ==========================================================
  // RESTORE REMEMBERED EMAIL
  // ==========================================================

  useEffect(() => {
    try {
      const rememberedEmail = localStorage.getItem(
        REMEMBERED_EMAIL_KEY
      );

      if (rememberedEmail) {
        setFormData((current) => ({
          ...current,
          email: current.email || rememberedEmail,
        }));
      }
    } catch {
      // Storage may be unavailable.
    }
  }, []);

  // ==========================================================
  // PRE-FILL EMAIL DURING BOOKING
  // ==========================================================

  useEffect(() => {
    if (!bookingReady || !isBookingLogin) return;

    const bookingEmail = booking?.patient?.email;

    if (bookingEmail) {
      setFormData((current) => ({
        ...current,
        email: current.email || bookingEmail,
      }));
    }
  }, [
    bookingReady,
    isBookingLogin,
    booking?.patient?.email,
  ]);

  // ==========================================================
  // LOGIN TYPE
  // ==========================================================

  function handleLoginTypeChange(type) {
    if (submitting) return;

    setLoginType(type);
    setError("");
    setShowPassword(false);

    setFormData((current) => ({
      ...current,
      password: "",
    }));
  }

  // ==========================================================
  // INPUT HANDLING
  // ==========================================================

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  // ==========================================================
  // SUBMIT LOGIN
  // ==========================================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (isBookingLogin && !bookingReady) {
      setError(
        "Your booking details are still loading. Please try again."
      );
      return;
    }

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);

    try {
      // ======================================================
      // AUTHENTICATE WITH EXISTING NEXT.JS API
      // ======================================================

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const result = await response
        .json()
        .catch(() => null);

      if (
        !response.ok ||
        result?.success !== true ||
        result?.authenticated !== true
      ) {
        setError(
          result?.error ||
            result?.message ||
            "Unable to sign in. Please check your email and password."
        );
        return;
      }

      // ======================================================
      // VERIFY REAL LOGIN SESSION
      // ======================================================

      const checkResponse = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const session = await checkResponse
        .json()
        .catch(() => null);

      if (
        !checkResponse.ok ||
        session?.authenticated !== true
      ) {
        setError(
          "Your login session could not be verified. Please try again."
        );
        return;
      }

      // ======================================================
      // VERIFY USER ROLE
      // ======================================================

      const userRole = getAuthenticatedRole(session);

      // Admin login requires a confirmed admin role.
      // Never grant admin access based on the selected tab.

      if (loginType === "admin" && userRole !== "admin") {
        setError(
          "This account does not have verified administrator access."
        );
        return;
      }

      // ======================================================
      // REMEMBER EMAIL ONLY
      // ======================================================

      try {
        if (rememberMe) {
          localStorage.setItem(
            REMEMBERED_EMAIL_KEY,
            email
          );
        } else {
          localStorage.removeItem(
            REMEMBERED_EMAIL_KEY
          );
        }
      } catch {
        // Login still works without local storage.
      }

      // Clear password from component state.
      setFormData((current) => ({
        ...current,
        password: "",
      }));

      // ======================================================
      // ADMIN REDIRECT
      // ======================================================

      if (userRole === "admin") {
        router.replace(ADMIN_DASHBOARD);
        router.refresh();
        return;
      }

      // ======================================================
      // CONTINUE PATIENT BOOKING
      // ======================================================

      if (isBookingLogin) {
        updateBooking({
          bookingMode: "account",
        });

        router.replace(REVIEW_PATH);
        router.refresh();
        return;
      }

      // ======================================================
      // REGULAR PATIENT LOGIN
      // ======================================================

      router.replace(PATIENT_DASHBOARD);
      router.refresh();
    } catch {
      setError(
        "Unable to connect to the login service. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ==========================================================
  // COMPONENT UI
  // ==========================================================

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-56px)] max-w-[1440px] overflow-hidden lg:grid-cols-[1.12fr_0.88fr]">

        {/* HOSPITAL IMAGE */}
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

        {/* LOGIN CONTENT */}
        <div className="flex items-center justify-center px-2 py-10 sm:px-8 lg:px-16 xl:px-24">
          <div className="w-full max-w-[520px]">

            {/* PINNOR LOGO */}
            <Link
              href="/"
              className="inline-flex items-center gap-3"
            >
              <HeartPulse
                className="size-12 fill-[#0cad4a] text-[#0cad4a]"
                strokeWidth={1.6}
              />

              <span className="text-[32px] font-bold text-black">
                Pinnor
              </span>
            </Link>

            {/* HEADING */}
            <div className="mt-12">
              <h1 className="text-[36px] font-bold text-black sm:text-[40px]">
                Welcome back
              </h1>

              <p className="mt-2 text-[17px] text-[#64646c]">
                Enter your details to access your account.
              </p>
            </div>

            {/* LOGIN TYPE SELECTOR */}
            <div className="mt-8 grid grid-cols-2 gap-3 rounded-[12px] bg-[#f5f7f5] p-2">

              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleLoginTypeChange("patient")
                }
                aria-pressed={loginType === "patient"}
                className={`flex items-center justify-center gap-2 rounded-[9px] px-3 py-4 text-[14px] font-semibold transition sm:text-[15px] ${
                  loginType === "patient"
                    ? "bg-[#0cad4a] text-white shadow-sm"
                    : "bg-transparent text-[#555] hover:bg-white"
                }`}
              >
                <UserRound className="size-5" />
                Patient Login
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleLoginTypeChange("admin")
                }
                aria-pressed={loginType === "admin"}
                className={`flex items-center justify-center gap-2 rounded-[9px] px-3 py-4 text-[14px] font-semibold transition sm:text-[15px] ${
                  loginType === "admin"
                    ? "bg-[#0cad4a] text-white shadow-sm"
                    : "bg-transparent text-[#555] hover:bg-white"
                }`}
              >
                <ShieldCheck className="size-5" />
                Admin Login
              </button>
            </div>

            {/* ADMIN INFORMATION */}
            {loginType === "admin" && (
              <div className="mt-4 rounded-[9px] border border-[#ccebd5] bg-[#f3fbf5] p-3">
                <p className="text-[14px] text-[#27683e]">
                  Administrator access is restricted to
                  authorized Pinnor accounts.
                </p>
              </div>
            )}

            {/* LOGIN FORM */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. you@email.com"
                  disabled={submitting}
                  className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 text-[16px] text-black outline-none focus:border-[#0cad4a] disabled:opacity-60"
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
                      showPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    disabled={submitting}
                    className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 pr-12 text-[16px] text-black outline-none focus:border-[#0cad4a] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (current) => !current
                      )
                    }
                    disabled={submitting}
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

              {/* SIGN IN BUTTON */}
              <button
                type="submit"
                disabled={
                  submitting ||
                  (isBookingLogin && !bookingReady)
                }
                className="flex h-[58px] w-full items-center justify-center rounded-[9px] bg-[#0cad4a] text-[17px] font-semibold text-white transition hover:bg-[#099a42] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Signing in..."
                  : loginType === "admin"
                    ? "Sign In as Admin"
                    : "Sign In"}
              </button>

              {/* OPTIONS */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(
                        event.target.checked
                      )
                    }
                    disabled={submitting}
                    className="size-5 accent-[#0cad4a]"
                  />

                  <span className="text-[15px] text-[#555]">
                    Remember me
                  </span>
                </label>

                <Link
                  href="/forgot-password"
                  className="text-[15px] font-semibold text-[#0cad4a]"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* LOGIN ERROR */}
              {error && (
                <p
                  role="alert"
                  className="rounded-[9px] border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
            </form>

            {/* DIVIDER */}
            <div className="my-7 flex items-center gap-5">
              <div className="h-px flex-1 bg-[#d6d6d6]" />

              <span className="text-[15px] text-[#656565]">
                or
              </span>

              <div className="h-px flex-1 bg-[#d6d6d6]" />
            </div>

            {/* GOOGLE SIGN IN */}
            <button
              type="button"
              disabled
              title="Google sign-in is not connected yet"
              className="flex h-[58px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#a8a8a8] bg-white text-[17px] font-semibold text-[#242424] opacity-60"
            >
              <span className="text-[20px] font-bold text-[#4285F4]">
                G
              </span>

              Sign in with Google
            </button>

            {/* SIGN UP */}
            {loginType === "patient" && (
              <p className="mt-5 text-center text-[14px] text-[#444]">
                Don&apos;t have an account?{" "}
                <Link
                  href={`/signup${authQuery}`}
                  className="font-medium text-[#0cad4a] hover:underline"
                >
                  Sign up
                </Link>
              </p>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}
