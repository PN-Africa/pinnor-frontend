
"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "pinnor-admin-profile-preview-v1";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const DEFAULT_SETTINGS = {
  fullName: "",
  email: "",
  photo: "",
  emailNotifications: true,
  inAppNotifications: true,
};

// ============================================================
// HELPERS
// ============================================================

function loadSettings() {
  if (typeof window === "undefined") {
    return { ...DEFAULT_SETTINGS };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return { ...DEFAULT_SETTINGS };
    }

    const parsed = JSON.parse(stored);

    return {
      fullName:
        typeof parsed.fullName === "string"
          ? parsed.fullName
          : "",

      email:
        typeof parsed.email === "string"
          ? parsed.email
          : "",

      photo:
        typeof parsed.photo === "string" &&
        /^data:image\/(jpeg|png);base64,/i.test(parsed.photo)
          ? parsed.photo
          : "",

      emailNotifications:
        parsed.emailNotifications !== false,

      inAppNotifications:
        parsed.inAppNotifications !== false,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "AU";

  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const INPUT_STYLE =
  "mt-2 h-[49px] w-full rounded-[9px] border border-[#d3d3d3] bg-white px-4 text-[14px] text-[#333] outline-none placeholder:text-[#888] focus:border-[#0cad4a] disabled:cursor-not-allowed disabled:bg-[#fafafa]";

// ============================================================
// NOTIFICATION SWITCH
// ============================================================

function NotificationSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-[34px] w-[65px] shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0cad4a] disabled:opacity-50 ${
        checked ? "bg-[#08ac4a]" : "bg-[#b5b5b5]"
      }`}
    >
      <span
        className={`absolute top-[4px] size-[26px] rounded-full bg-white shadow-sm transition-all ${
          checked ? "left-[35px]" : "left-[4px]"
        }`}
      />
    </button>
  );
}

// ============================================================
// SETTINGS PAGE
// ============================================================

export default function AdminSettingsPage() {
  const imageInputRef = useRef(null);

  const [form, setForm] = useState({
    ...DEFAULT_SETTINGS,
  });

  const [savedForm, setSavedForm] = useState({
    ...DEFAULT_SETTINGS,
  });

  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================================
  // LOAD SAVED SETTINGS
  // ==========================================================

  useEffect(() => {
    const existing = loadSettings();

    setForm(existing);
    setSavedForm(existing);
    setReady(true);
  }, []);

  // ==========================================================
  // UPDATE FIELD
  // ==========================================================

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  }

  // ==========================================================
  // UPLOAD PHOTO
  // ==========================================================

  function handlePhotoUpload(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (
      file.type !== "image/jpeg" &&
      file.type !== "image/png"
    ) {
      setError("Only JPG and PNG images are allowed.");
      setSuccess("");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("The photo must be 2 MB or smaller.");
      setSuccess("");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Unable to read the selected image.");
        return;
      }

      updateField("photo", reader.result);
    };

    reader.onerror = () => {
      setError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  }

  // ==========================================================
  // CANCEL UNSAVED CHANGES
  // ==========================================================

  function handleCancel() {
    setForm({ ...savedForm });
    setError("");
    setSuccess("");
  }

  // ==========================================================
  // SAVE PROFILE AND NOTIFICATION PREFERENCES
  // ==========================================================

  function handleSave(event) {
    event.preventDefault();

    if (!ready) return;

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    let existingProfile = {};

try {
  const stored = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}"
  );

  if (
    stored &&
    typeof stored === "object" &&
    !Array.isArray(stored)
  ) {
    existingProfile = stored;
  }
} catch {
  existingProfile = {};
}

const updated = {
  ...existingProfile,
  fullName,
  email,
  photo: form.photo,
  emailNotifications: form.emailNotifications,
  inAppNotifications: form.inAppNotifications,
};

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );

      window.dispatchEvent(
        new Event("pinnor-admin-profile-updated")
      );

      setForm(updated);
      setSavedForm(updated);
      setError("");

      setSuccess(
        "Profile and notification preferences saved locally. Your live Admin account has not been changed."
      );
    } catch {
      setError(
        "Unable to save settings. Try using a smaller profile photo."
      );
      setSuccess("");
    }
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="mx-auto w-full max-w-[1250px] px-5 py-10 sm:px-8 lg:px-12">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div>
        <h1 className="text-[32px] font-bold tracking-[-0.5px] text-[#171717]">
          Settings
        </h1>

        <p className="mt-1 text-[16px] tracking-[0.2px] text-[#444]">
          Manage your profile, password and preferences.
        </p>
      </div>

      <div className="mt-6 border-t border-[#d0d0d0]" />

      <form onSubmit={handleSave}>

        {/* ====================================================
            PROFILE SETTINGS
        ==================================================== */}

        <section className="grid gap-7 border-b border-[#d0d0d0] py-11 lg:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.5fr)] lg:gap-10">

          {/* LEFT SIDE */}
          <div>
            <h2 className="text-[20px] font-bold text-[#373737]">
              Profile settings
            </h2>

            <p className="mt-1 max-w-[270px] text-[14px] leading-5 text-[#777]">
              Your name, email and photo as shown across
              Pinnor
            </p>
          </div>

          {/* RIGHT SIDE */}
          <div className="min-w-0 w-full max-w-[580px]">

            {/* PROFILE PHOTO */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex size-[86px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d9f8e6] text-[27px] font-bold text-[#0eae4d]">
                {form.photo ? (
                  <img
                    src={form.photo}
                    alt="Admin profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(form.fullName)
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() =>
                      imageInputRef.current?.click()
                    }
                    className="inline-flex h-[38px] items-center justify-center rounded-[9px] border border-[#d0d0d0] bg-white px-4 text-[13px] font-medium text-[#333] hover:bg-[#f7f7f7] disabled:opacity-50"
                  >
                    Upload photo
                  </button>

                  <button
                    type="button"
                    disabled={!ready || !form.photo}
                    onClick={() =>
                      updateField("photo", "")
                    }
                    className="text-[13px] text-[#777] hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>

                <p className="mt-2 text-[12px] text-[#888]">
                  JPG or PNG, up to 2 MB.
                </p>
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handlePhotoUpload}
                className="hidden"
                aria-label="Choose profile photo"
              />
            </div>

            {/* FULL NAME */}
            <div className="mt-5">
              <label
                htmlFor="settings-full-name"
                className="text-[16px] font-semibold text-[#333]"
              >
                Full name
              </label>

              <input
                id="settings-full-name"
                type="text"
                autoComplete="name"
                maxLength={120}
                placeholder="Amara Okoye"
                disabled={!ready}
                value={form.fullName}
                onChange={(event) =>
                  updateField(
                    "fullName",
                    event.target.value
                  )
                }
                className={INPUT_STYLE}
              />
            </div>

            {/* EMAIL */}
            <div className="mt-4">
              <label
                htmlFor="settings-email"
                className="text-[16px] font-semibold text-[#333]"
              >
                Email address
              </label>

              <input
                id="settings-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="amaraokoye@gmail.com"
                disabled={!ready}
                value={form.email}
                onChange={(event) =>
                  updateField("email", event.target.value)
                }
                className={INPUT_STYLE}
              />
            </div>
          </div>
        </section>

        {/* ====================================================
            CHANGE PASSWORD
        ==================================================== */}

        <section className="grid gap-7 border-b border-[#d0d0d0] py-12 lg:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.5fr)] lg:gap-10">

          {/* LEFT SIDE */}
          <div>
            <h2 className="text-[20px] font-bold text-[#373737]">
              Change Password
            </h2>

            <p className="mt-1 max-w-[270px] text-[14px] leading-5 text-[#777]">
              Use a strong password you have not used
              anywhere else.
            </p>
          </div>

          {/* RIGHT SIDE */}
          <div className="min-w-0 w-full max-w-[580px]">
            <fieldset disabled>
              {/* CURRENT PASSWORD */}
              <div>
                <label
                  htmlFor="settings-current-password"
                  className="text-[16px] font-semibold text-[#333]"
                >
                  Current password
                </label>

                <input
                  id="settings-current-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  className={INPUT_STYLE}
                />
              </div>

              {/* NEW PASSWORD */}
              <div className="mt-5">
                <label
                  htmlFor="settings-new-password"
                  className="text-[16px] font-semibold text-[#333]"
                >
                  New password
                </label>

                <input
                  id="settings-new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  className={INPUT_STYLE}
                />

                <p className="mt-2 text-[12px] text-[#888]">
                  At least 8 characters, with a number or
                  symbol.
                </p>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="mt-4">
                <label
                  htmlFor="settings-confirm-password"
                  className="text-[16px] font-semibold text-[#333]"
                >
                  Confirm new password
                </label>

                <input
                  id="settings-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  className={INPUT_STYLE}
                />
              </div>
            </fieldset>

            <p className="mt-3 text-[12px] text-[#888]">
              Password changes will be available when
              real Admin authentication is connected.
            </p>
          </div>
        </section>

        {/* ====================================================
            NOTIFICATIONS
        ==================================================== */}

        <section className="grid gap-7 border-b border-[#d0d0d0] py-12 lg:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.5fr)] lg:gap-10">

          {/* LEFT SIDE */}
          <div>
            <h2 className="text-[20px] font-bold text-[#373737]">
              Notifications
            </h2>

            <p className="mt-1 max-w-[270px] text-[14px] leading-5 text-[#777]">
              Choose how Pinnor keeps you informed.
            </p>
          </div>

          {/* RIGHT SIDE */}
          <div className="min-w-0 w-full max-w-[580px] space-y-7">

            {/* EMAIL NOTIFICATIONS */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[16px] font-medium text-[#333]">
                  Email Notifications
                </p>

                <p className="mt-1 text-[14px] leading-5 text-[#777]">
                  Booking activity and account alerts
                  sent to your inbox.
                </p>
              </div>

              <NotificationSwitch
                label="Email Notifications"
                checked={form.emailNotifications}
                disabled={!ready}
                onChange={(value) =>
                  updateField(
                    "emailNotifications",
                    value
                  )
                }
              />
            </div>

            {/* IN-APP NOTIFICATIONS */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[16px] font-medium text-[#333]">
                  In-app notifications
                </p>

                <p className="mt-1 text-[14px] leading-5 text-[#777]">
                  Alerts shown in the dashboard while
                  you&apos;re signed in.
                </p>
              </div>

              <NotificationSwitch
                label="In-app notifications"
                checked={form.inAppNotifications}
                disabled={!ready}
                onChange={(value) =>
                  updateField(
                    "inAppNotifications",
                    value
                  )
                }
              />
            </div>
          </div>
        </section>

        {/* ====================================================
            FEEDBACK
        ==================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-[13px] text-[#14804a]"
          >
            {success}
          </div>
        )}

        {/* ====================================================
            BOTTOM ACTIONS
        ==================================================== */}

        <div className="flex flex-wrap items-center justify-end gap-5 py-12">

          {/* CANCEL */}
          <button
            type="button"
            onClick={handleCancel}
            disabled={!ready}
            className="inline-flex h-[44px] min-w-[110px] items-center justify-center rounded-[9px] border border-[#c9c9c9] bg-white px-6 text-[15px] font-semibold text-[#222] hover:bg-[#f7f7f7] disabled:opacity-50"
          >
            Cancel
          </button>

          {/* SAVE CHANGES */}
          <button
            type="submit"
            disabled={!ready}
            className="inline-flex h-[44px] min-w-[160px] items-center justify-center rounded-[9px] bg-[#08ad4b] px-6 text-[15px] font-semibold text-white hover:bg-[#079643] disabled:opacity-50"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
