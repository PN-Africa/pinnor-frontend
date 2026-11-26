"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ChevronDown,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { addAdminUser } from "@/lib/admin-users-store";

// ============================================================
// CONFIGURATION
// ============================================================

const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  role: "",
  active: true,
};

const INPUT_CLASS =
  "h-[52px] w-full rounded-[9px] border border-[#d4d4d4] bg-white px-4 pl-11 text-[14px] text-[#333] outline-none placeholder:text-[#999] focus:border-[#0cad4a]";

function FormLabel({ children, required = false }) {
  return (
    <span className="mb-2 block text-[14px] font-semibold text-[#333]">
      {children}

      {required && (
        <span className="ml-1 text-[#0cad4a]">*</span>
      )}
    </span>
  );
}

// ============================================================
// ADD USER PAGE
// ============================================================

export default function AddAdminUserPage() {
  const router = useRouter();

  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  }

  function resetForm() {
    setForm({ ...INITIAL_FORM });
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    const result = addAdminUser(form);

    if (!result.success) {
      setError(result.message);
      setSaving(false);
      return;
    }

    router.push("/admin/users");
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-9 sm:px-8 lg:px-11">
      {/* BACK */}
      <Link
        href="/admin/users"
        className="mb-5 inline-flex items-center gap-2 text-[13px] font-medium text-[#0cad4a] hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to Users
      </Link>

      {/* PAGE HEADER */}
      <div>
        <h1 className="text-[32px] font-bold tracking-[-0.5px] text-[#171717]">
          Add User
        </h1>

        <p className="mt-1 text-[16px] text-[#555]">
          Create a new admin user and manage access levels.
        </p>
      </div>

      <p className="mt-4 text-[12px] text-[#888]">
        Prototype mode: this form saves a local directory
        entry. It does not create a login account or grant
        actual system permissions.
      </p>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="mt-8">
        <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
          {/* FULL NAME */}
          <label className="block">
            <FormLabel required>
              Full Name
            </FormLabel>

            <div className="relative">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#999]" />

              <input
                type="text"
                required
                autoComplete="name"
                maxLength={120}
                value={form.fullName}
                onChange={(event) =>
                  updateField(
                    "fullName",
                    event.target.value
                  )
                }
                placeholder="Enter full name"
                className={INPUT_CLASS}
              />
            </div>
          </label>

          {/* EMAIL */}
          <label className="block">
            <FormLabel required>
              Email Address
            </FormLabel>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#999]" />

              <input
                type="email"
                required
                autoComplete="email"
                maxLength={254}
                value={form.email}
                onChange={(event) =>
                  updateField(
                    "email",
                    event.target.value
                  )
                }
                placeholder="example@pinnor.com"
                className={INPUT_CLASS}
              />
            </div>
          </label>

          {/* PHONE */}
          <label className="block">
            <FormLabel>
              Phone Number (optional)
            </FormLabel>

            <div className="relative">
              <Phone className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#999]" />

              <input
                type="tel"
                autoComplete="tel"
                maxLength={20}
                value={form.phone}
                onChange={(event) =>
                  updateField(
                    "phone",
                    event.target.value
                  )
                }
                placeholder="e.g +234 801 234 5678"
                className={INPUT_CLASS}
              />
            </div>
          </label>

          {/* ROLE */}
          <label className="block">
            <FormLabel required>
              Role
            </FormLabel>

            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#999]" />

              <select
                required
                value={form.role}
                onChange={(event) =>
                  updateField(
                    "role",
                    event.target.value
                  )
                }
                className={`${INPUT_CLASS} appearance-none pr-11`}
              >
                <option value="">
                  Select user role
                </option>

                <option value="Administrator">
                  Administrator
                </option>

                <option value="Staff">
                  Staff
                </option>

                <option value="Viewer">
                  Viewer
                </option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
            </div>
          </label>
        </div>

        {/* STATUS */}
        <div className="mt-8">
          <FormLabel>
            Status
          </FormLabel>

          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={form.active}
              aria-label="User active status"
              onClick={() =>
                updateField(
                  "active",
                  !form.active
                )
              }
              className={`relative h-[30px] w-[57px] rounded-full transition-colors ${
                form.active
                  ? "bg-[#0cad4a]"
                  : "bg-[#bcbcbc]"
              }`}
            >
              <span
                className={`absolute top-[4px] size-[22px] rounded-full bg-white shadow-sm transition-all ${
                  form.active
                    ? "left-[31px]"
                    : "left-[4px]"
                }`}
              />
            </button>

            <span className="text-[14px] font-medium text-[#444]">
              {form.active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-600"
          >
            {error}
          </div>
        )}

        {/* BUTTONS */}
        <div className="mt-12 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[8px] border border-[#a7e0bc] bg-white px-5 text-[14px] font-semibold text-[#0cad4a] transition hover:bg-[#effbf3]"
          >
            <RotateCcw className="size-4" />
            Reset
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[8px] bg-[#0cad4a] px-6 text-[14px] font-semibold text-white transition hover:bg-[#099842] disabled:opacity-50"
          >
            <Save className="size-4" />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
