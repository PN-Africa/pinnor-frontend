"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { useBooking } from "@/context/BookingContext";
import { useMockAuth } from "@/context/MockAuthContext";

const EMPTY_FORM = {
  fullName: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  email: "",
  reasonForVisit: "",
};

const REVIEW_SELECTION_PATH =
  "/bookings/review-selection";

const CREATE_ACCOUNT_PATH = "/signup";

function getLocalPhone(phone = "") {
  const cleaned = String(phone).replace(/\D/g, "");

  if (cleaned.startsWith("234")) {
    return cleaned.slice(3).replace(/^0/, "");
  }

  return cleaned.replace(/^0/, "");
}

function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(new Date())
    .filter((part) => part.type !== "literal");

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export default function PatientInformationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const returnTo = searchParams.get("returnTo");

  const isEditingFromReview =
    returnTo === "review-selection" ||
    returnTo === "review";

  const {
    booking,
    updateBooking,
    ready: bookingReady,
  } = useBooking();

  const {
    user,
    isLoggedIn,
    ready: authReady,
  } = useMockAuth();

  const signedIn =
    authReady &&
    isLoggedIn &&
    Boolean(user?.email);

  const [formData, setFormData] =
    useState(EMPTY_FORM);

  const [createAccount, setCreateAccount] =
    useState(false);

  const [initialized, setInitialized] =
    useState(false);

  const [formError, setFormError] =
    useState("");

  // RESTORE PATIENT INFORMATION
  useEffect(() => {
    if (
      !bookingReady ||
      !authReady ||
      initialized
    ) {
      return;
    }

    const savedPatient = booking?.patient || {};

    const patientMatchesAccount =
      signedIn &&
      normalizeEmail(savedPatient.email) ===
        normalizeEmail(user.email);

    if (signedIn) {
      setFormData({
        fullName: user.fullName || "",
        phone: getLocalPhone(user.phone),
        email: user.email || "",

        gender: patientMatchesAccount
          ? savedPatient.gender || ""
          : "",

        dateOfBirth: patientMatchesAccount
          ? savedPatient.dateOfBirth || ""
          : "",

        reasonForVisit: patientMatchesAccount
          ? savedPatient.reasonForVisit || ""
          : "",
      });

      setCreateAccount(false);
    } else {
      setFormData({
        fullName: savedPatient.fullName || "",
        phone: getLocalPhone(savedPatient.phone),
        gender: savedPatient.gender || "",
        dateOfBirth: savedPatient.dateOfBirth || "",
        email: savedPatient.email || "",
        reasonForVisit:
          savedPatient.reasonForVisit || "",
      });

      setCreateAccount(
        booking?.bookingMode === "account"
      );
    }

    setInitialized(true);
  }, [
    bookingReady,
    authReady,
    initialized,
    booking,
    signedIn,
    user,
  ]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setFormError("");
  }

  function handlePhoneChange(event) {
    let digits = event.target.value
      .replace(/\D/g, "")
      .slice(0, 13);

    if (digits.startsWith("234")) {
      digits = digits.slice(3);
    }

    if (digits.startsWith("0")) {
      digits = digits.slice(1);
    }

    setFormData((current) => ({
      ...current,
      phone: digits.slice(0, 10),
    }));

    setFormError("");
  }

  function handleContinue(event) {
    event.preventDefault();

    if (
      !bookingReady ||
      !authReady ||
      !initialized
    ) {
      return;
    }

    const localPhone = getLocalPhone(
      formData.phone
    );

    const validName = Boolean(
      formData.fullName.trim()
    );

    const validPhone =
      /^[789][01]\d{8}$/.test(localPhone);

    const validEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      );

    if (
      !validName ||
      !validPhone ||
      !validEmail
    ) {
      setFormError(
        "Please enter your full name, a valid Nigerian phone number, and a valid email address."
      );
      return;
    }

    if (
      signedIn &&
      normalizeEmail(formData.email) !==
        normalizeEmail(user.email)
    ) {
      setFormError(
        "The patient email must match your signed-in account."
      );
      return;
    }

    const patient = {
      fullName: formData.fullName.trim(),
      phone: `+234${localPhone}`,
      gender: formData.gender,
      dateOfBirth: formData.dateOfBirth,
      email: normalizeEmail(formData.email),
      reasonForVisit:
        formData.reasonForVisit.trim(),
    };

    updateBooking({
      patient,
      bookingMode: signedIn
        ? "account"
        : createAccount
          ? "account"
          : "guest",
    });

    // Signed-in patients continue directly.
    if (signedIn) {
      router.push(REVIEW_SELECTION_PATH);
      return;
    }

    // Editing personal details returns to Review.
    if (isEditingFromReview) {
      router.push(REVIEW_SELECTION_PATH);
      return;
    }

    // Account registration is optional.
    if (createAccount) {
      const params = new URLSearchParams({
        source: "booking",
        returnTo: REVIEW_SELECTION_PATH,
      });

      router.push(
        `${CREATE_ACCOUNT_PATH}?${params.toString()}`
      );
      return;
    }

    // Guest booking needs no login or OTP.
    router.push(REVIEW_SELECTION_PATH);
  }

  const backHref = isEditingFromReview
    ? REVIEW_SELECTION_PATH
    : booking?.provider?.id
      ? `/bookings/${booking.provider.id}/select-date-time`
      : "/bookings/doctors";

  const fieldClass =
    "h-[52px] w-full rounded-[9px] border border-[#9f9f9f] bg-white px-3.5 text-[15px] text-[#242424] outline-none transition placeholder:text-[#8a8a8a] focus:border-[#0cad4a] focus:ring-1 focus:ring-[#0cad4a]";

  const labelClass =
    "mb-2 block text-[16px] font-semibold text-[#222]";

  if (
    !bookingReady ||
    !authReady ||
    !initialized
  ) {
    return (
      <div className="site-frame flex min-h-[480px] items-center justify-center">
        <p className="text-[#707070]">
          Loading your information...
        </p>
      </div>
    );
  }

  return (
    <div className="site-frame pb-[54px] pt-[34px] sm:pb-[60px] sm:pt-[38px]">
      {/* PAGE HEADING */}
      <div>
        <h1 className="text-[25px] font-bold leading-tight text-[#111] sm:text-[27px]">
          Your Information
        </h1>

        <p className="mt-1 text-[15px] leading-6 text-[#777]">
          Please provide your details to complete
          the booking.
        </p>
      </div>

      {/* PATIENT INFORMATION INTRODUCTION */}
      <div className="mt-4 flex items-center gap-4">
        <div className="flex size-[62px] shrink-0 items-center justify-center rounded-full bg-[#d4f4e0] text-[#0cad4a]">
          <UserRound
            className="size-7"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-[19px] font-bold text-[#171717]">
            Patient information
          </h2>

          <p className="mt-0.5 text-[14px] leading-6 text-[#747474]">
            {signedIn
              ? "Review your account details before continuing."
              : "Please fill in your details below. All fields are required unless otherwise stated."}
          </p>
        </div>
      </div>

      {/* SIGNED-IN PATIENT NOTICE */}
      {signedIn && (
        <div className="mt-5 flex items-start gap-3 rounded-[9px] border border-[#93bca3] bg-[#effbf3] px-4 py-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#0cad4a]" />

          <div>
            <p className="text-[14px] font-semibold text-[#07863a]">
              Signed in as {user.fullName || "Patient"}
            </p>

            <p className="mt-1 text-[13px] leading-5 text-[#55715e]">
              Your account details have been filled in.
              You can proceed to Review Selection
              without creating another account.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleContinue} className="mt-4">
        <div className="grid gap-x-[18px] gap-y-[26px] md:grid-cols-2">
          {/* FULL NAME */}
          <div>
            <label
              htmlFor="fullName"
              className={labelClass}
            >
              Full Name*
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g Sarah Johnson"
              readOnly={signedIn}
              className={`${fieldClass} ${
                signedIn
                  ? "bg-[#f7f9f7] text-[#555]"
                  : ""
              }`}
            />
          </div>

          {/* PHONE NUMBER */}
          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone Number*
            </label>

            <div className="flex h-[52px] overflow-hidden rounded-[9px] border border-[#9f9f9f] bg-white transition focus-within:border-[#0cad4a] focus-within:ring-1 focus-within:ring-[#0cad4a]">
              <div className="flex shrink-0 items-center gap-2 border-r border-[#aaa] px-3 text-[14px] text-[#777]">
                <span
                  className="text-[17px]"
                  aria-label="Nigeria"
                >
                  🇳🇬
                </span>

                <span>+234</span>
              </div>

              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                required
                pattern="[789][01][0-9]{8}"
                title="Enter a valid 10-digit Nigerian mobile number after +234"
                value={formData.phone}
                onChange={handlePhoneChange}
                readOnly={signedIn}
                placeholder="e.g 800 000 0000"
                className={`h-full min-w-0 flex-1 px-4 text-[15px] text-[#222] outline-none placeholder:text-[#8a8a8a] ${
                  signedIn
                    ? "bg-[#f7f9f7]"
                    : "bg-transparent"
                }`}
              />
            </div>
          </div>

          {/* GENDER */}
          <div>
            <label htmlFor="gender" className={labelClass}>
              Gender{" "}
              <span className="font-medium text-[#444]">
                (Optional)
              </span>
            </label>

            <div className="relative">
              <UserRound
                className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[#818181]"
                strokeWidth={1.6}
                aria-hidden="true"
              />

              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`${fieldClass} appearance-none pl-10 pr-10 ${
                  !formData.gender ? "text-[#777]" : ""
                }`}
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">
                  Prefer not to say
                </option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
            </div>
          </div>

          {/* DATE OF BIRTH */}
          <div>
            <label
              htmlFor="dateOfBirth"
              className={labelClass}
            >
              Date of Birth{" "}
              <span className="font-medium text-[#444]">
                (Optional)
              </span>
            </label>

            <div className="relative">
              <CalendarDays
                className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-[#777]"
                strokeWidth={1.6}
                aria-hidden="true"
              />

              <input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                max={getTodayDate()}
                value={formData.dateOfBirth}
                onChange={handleChange}
                className={`${fieldClass} pl-10`}
              />
            </div>
          </div>

          {/* EMAIL ADDRESS */}
          <div className="md:col-span-2">
            <label htmlFor="email" className={labelClass}>
              Email Address*
            </label>

            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-[#777]"
                strokeWidth={1.7}
                aria-hidden="true"
              />

              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                readOnly={signedIn}
                placeholder="e.g sarah@gmail.com"
                className={`${fieldClass} pl-10 ${
                  signedIn
                    ? "bg-[#f7f9f7] text-[#555]"
                    : ""
                }`}
              />
            </div>
          </div>
        </div>

        {/* SECURITY NOTICE */}
        <div className="mt-[26px] flex min-h-[51px] items-center gap-2 rounded-[8px] border border-[#93bca3] bg-[#d5f5e1] px-3 py-2 text-[#0cad4a] shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)]">
          <ShieldCheck
            className="size-5 shrink-0"
            fill="#0cad4a"
            stroke="white"
            strokeWidth={2}
          />

          <p className="text-[14px] leading-5">
            Your information will be used to prepare
            your appointment request.
            {!signedIn &&
              " Account registration is optional."}
          </p>
        </div>

        {/* CREATE ACCOUNT CHECKBOX */}
        {!signedIn && (
          <div className="mt-[26px]">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={createAccount}
                onChange={(event) => {
                  setCreateAccount(event.target.checked);
                  setFormError("");
                }}
                className="size-[25px] shrink-0 cursor-pointer rounded-[5px] accent-[#0cad4a]"
              />

              <span className="text-[16px] leading-6 text-[#383838] sm:text-[17px]">
                Create an account and make your next
                booking easier
              </span>
            </label>

            {createAccount && (
              <p className="ml-[37px] mt-2 text-[13px] leading-5 text-[#777]">
                After clicking Continue, you will be
                directed to account registration.
                Complete verification and sign in
                before returning to your booking.
              </p>
            )}
          </div>
        )}

        {/* FORM ERROR */}
        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-[9px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700"
          >
            {formError}
          </div>
        )}

        {/* NAVIGATION BUTTONS */}
        <div className="mt-[47px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={backHref}
            className="inline-flex min-h-[59px] w-full items-center justify-center gap-4 rounded-[18px] border border-[#0cad4a] bg-white px-7 text-[16px] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3] sm:w-[270px]"
          >
            <ArrowLeft className="size-5" />
            Back
          </Link>

          <button
            type="submit"
            className="inline-flex min-h-[59px] w-full items-center justify-center gap-4 rounded-[18px] bg-[#0cad4a] px-7 text-[17px] font-semibold text-white transition hover:bg-[#099a42] sm:w-[286px]"
          >
            {signedIn
              ? "Continue to Review"
              : "Continue"}

            <ArrowRight className="size-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
