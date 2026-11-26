
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  Pencil,
  X,
} from "lucide-react";

const PROFILE_KEY = "pinnor-admin-profile-preview-v1";
const PROFILE_EVENT = "pinnor-admin-profile-updated";

const EMPTY_PROFILE = {
  fullName: "",
  email: "",
  phone: "",
  photo: "",
};

function readStoredProfile() {
  if (typeof window === "undefined") return {};

  try {
    const data = JSON.parse(
      localStorage.getItem(PROFILE_KEY) || "{}"
    );

    return data && typeof data === "object" && !Array.isArray(data)
      ? data
      : {};
  } catch {
    return {};
  }
}

function normalizeProfile(data) {
  return {
    fullName:
      typeof data.fullName === "string"
        ? data.fullName
        : "",
    email:
      typeof data.email === "string"
        ? data.email
        : "",
    phone:
      typeof data.phone === "string"
        ? data.phone
        : "",
    photo:
      typeof data.photo === "string" &&
      /^data:image\/(jpeg|png);base64,/i.test(data.photo)
        ? data.photo
        : "",
  };
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return parts.length
    ? parts
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("")
    : "AU";
}

function InformationField({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[14px] text-[#888]">{label}</p>
      <p className="mt-2 break-words text-[16px] font-medium text-[#333]">
        {value || "Not provided"}
      </p>
    </div>
  );
}

const INPUT =
  "mt-2 h-[46px] w-full rounded-[9px] border border-[#d5d5d5] bg-white px-4 text-[14px] text-[#333] outline-none focus:border-[#0cad4a]";

export default function AdminProfilePage() {
  const inputRef = useRef(null);

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [draft, setDraft] = useState(EMPTY_PROFILE);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    function synchronize() {
      const saved = normalizeProfile(readStoredProfile());

      setProfile(saved);
      setReady(true);
    }

    function onStorage(event) {
      if (event.key === PROFILE_KEY) synchronize();
    }

    synchronize();

    window.addEventListener(PROFILE_EVENT, synchronize);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(PROFILE_EVENT, synchronize);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function persistProfile(changes) {
    try {
      // Preserve notification preferences in Settings.
      const stored = readStoredProfile();

      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          ...stored,
          ...changes,
        })
      );

      window.dispatchEvent(new Event(PROFILE_EVENT));

      setNotice(
        "Profile preview saved in this browser. Your live Admin account has not been updated."
      );

      setError("");
      return true;
    } catch {
      setError(
        "Unable to save your profile. Try a smaller image."
      );
      setNotice("");
      return false;
    }
  }

  function startEditing() {
    setDraft({ ...profile });
    setEditing(true);
    setNotice("");
    setError("");
  }

  function cancelEditing() {
    setEditing(false);
    setDraft({ ...profile });
    setError("");
  }

  function savePersonalInformation(event) {
    event.preventDefault();

    const fullName = draft.fullName.trim();
    const email = draft.email.trim().toLowerCase();
    const phone = draft.phone.trim();

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (phone && !/^\+?[\d\s()-]{7,20}$/.test(phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    const saved = persistProfile({
      fullName,
      email,
      phone,
    });

    if (saved) setEditing(false);
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (
      !["image/jpeg", "image/png"].includes(file.type)
    ) {
      setError("Choose a JPG or PNG photo.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Photo must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Unable to load the photo.");
        return;
      }

      persistProfile({ photo: reader.result });
    };

    reader.onerror = () => {
      setError("Unable to load the photo.");
    };

    reader.readAsDataURL(file);
  }

  const displayName = profile.fullName || "Admin User";

  return (
    <main className="mx-auto w-full max-w-[1300px] px-5 py-8 sm:px-8 lg:px-12">
      {/* BACK TO DASHBOARD */}
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0aa34a] hover:underline"
      >
        <ArrowLeft className="size-[18px]" />
        Back to Dashboard
      </Link>

      {/* PAGE HEADING */}
      <div className="mt-7">
        <h1 className="text-[32px] font-bold tracking-[-0.5px] text-black">
          My Profile
        </h1>

        <p className="mt-1 text-[17px] text-[#444]">
          Your account details as they appear to your team.
        </p>
      </div>

      {/* PROFILE HERO */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-6 rounded-[12px] border border-[#85d4a8] bg-[#edf9f1] px-5 py-6 sm:px-7">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex size-[90px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d4f6e2] text-[29px] font-bold text-[#07a74b]">
            {profile.photo ? (
              <img
                src={profile.photo}
                alt="Admin profile"
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(displayName)
            )}
          </div>

          <div className="min-w-0">
            <h2 className="break-words text-[22px] font-bold text-[#333]">
              {displayName}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#7ec79b] bg-white px-3 py-1 text-[13px] font-medium text-[#333]">
                Administrator
              </span>

              <span className="text-[13px] font-medium text-[#139e51]">
                Profile preview
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!ready}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-[43px] items-center gap-2 rounded-[8px] border border-[#c9c9c9] bg-white px-4 text-[14px] font-medium text-[#444] hover:bg-[#f9f9f9] disabled:opacity-50"
          >
            <Camera className="size-4" />
            Upload photo
          </button>

          <button
            type="button"
            disabled={!ready}
            onClick={startEditing}
            className="inline-flex h-[43px] items-center gap-2 rounded-[8px] bg-[#08ad4b] px-5 text-[14px] font-semibold text-white hover:bg-[#079541] disabled:opacity-50"
          >
            <Pencil className="size-4" />
            Edit Profile
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            onChange={handlePhoto}
            className="hidden"
            aria-label="Choose Admin profile photo"
          />
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-[13px] text-[#14804a]"
        >
          {notice}
        </p>
      )}

      {/* PERSONAL INFORMATION */}
      <section className="mt-6 rounded-[12px] border border-[#cecece] bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[21px] font-bold text-[#383838]">
            Personal Information
          </h2>

          {!editing && (
            <button
              type="button"
              disabled={!ready}
              onClick={startEditing}
              className="text-[15px] font-medium text-[#07a64b] hover:underline disabled:opacity-50"
            >
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <form
            onSubmit={savePersonalInformation}
            className="mt-6"
          >
            <div className="grid gap-x-12 gap-y-6 sm:grid-cols-2">
              <label className="block text-[14px] font-medium text-[#555]">
                Full name
                <input
                  required
                  value={draft.fullName}
                  onChange={(event) =>
                    setDraft((previous) => ({
                      ...previous,
                      fullName: event.target.value,
                    }))
                  }
                  className={INPUT}
                  maxLength={120}
                  autoComplete="name"
                />
              </label>

              <label className="block text-[14px] font-medium text-[#555]">
                Email address
                <input
                  type="email"
                  required
                  value={draft.email}
                  onChange={(event) =>
                    setDraft((previous) => ({
                      ...previous,
                      email: event.target.value,
                    }))
                  }
                  className={INPUT}
                  maxLength={254}
                  autoComplete="email"
                />
              </label>

              <label className="block text-[14px] font-medium text-[#555]">
                Phone number
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(event) =>
                    setDraft((previous) => ({
                      ...previous,
                      phone: event.target.value,
                    }))
                  }
                  className={INPUT}
                  maxLength={20}
                  placeholder="+234..."
                  autoComplete="tel"
                />
              </label>

              <InformationField
                label="Role"
                value="Administrator (preview)"
              />
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex h-[42px] items-center gap-2 rounded-lg border border-[#d5d5d5] px-5 text-[14px] font-semibold text-[#555]"
              >
                <X className="size-4" />
                Cancel
              </button>

              <button
                type="submit"
                className="inline-flex h-[42px] items-center gap-2 rounded-lg bg-[#0cad4a] px-5 text-[14px] font-semibold text-white hover:bg-[#079541]"
              >
                <Check className="size-4" />
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-7 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            <InformationField
              label="Full name"
              value={profile.fullName}
            />

            <InformationField
              label="Email address"
              value={profile.email}
            />

            <InformationField
              label="Phone number"
              value={profile.phone}
            />

            <InformationField
              label="Role"
              value="Administrator (preview)"
            />
          </div>
        )}
      </section>

      {/* ACCOUNT DETAILS */}
      <section className="mt-6 rounded-[12px] border border-[#cecece] bg-white p-5 sm:p-7">
        <h2 className="text-[21px] font-bold text-[#383838]">
          Account Details
        </h2>

        <div className="mt-7 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          <InformationField
            label="Member since"
            value="Not available yet"
          />

          <InformationField
            label="Last login"
            value="Not available yet"
          />

          <div>
            <p className="text-[14px] text-[#888]">
              Password
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-4">
              <span className="text-[14px] text-[#555]">
                Not connected
              </span>

              <Link
                href="/admin/settings"
                className="text-[15px] font-medium text-[#0ba64d] hover:underline"
              >
                Change
              </Link>
            </div>
          </div>

          <InformationField
            label="Account status"
            value="Authentication not connected"
          />
        </div>
      </section>

      <p className="mt-5 text-[12px] text-[#888]">
        This is a local Admin profile preview. Membership,
        login history and real account status will be shown
        after Kelvin&apos;s authentication API is connected.
      </p>
    </main>
  );
}
