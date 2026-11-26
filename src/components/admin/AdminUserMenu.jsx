
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  ChevronDown,
  CircleHelp,
  LogOut,
  Settings2,
  UserRound,
  X,
} from "lucide-react";

const PROFILE_KEY = "pinnor-admin-profile-preview-v1";

function readProfile() {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(PROFILE_KEY);
    if (!stored) return null;

    const profile = JSON.parse(stored);

    return {
      name:
        typeof profile.fullName === "string"
          ? profile.fullName.trim()
          : "",
      photo:
        typeof profile.photo === "string" &&
        /^data:image\/(png|jpeg);base64,/i.test(profile.photo)
          ? profile.photo
          : "",
    };
  } catch {
    return null;
  }
}

function getInitials(name) {
  return String(name || "Admin User")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function Avatar({ photo, name, size = "small" }) {
  const large = size === "large";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d7f7e4] font-bold text-[#0aaa4c] ${
        large
          ? "size-[72px] text-[26px]"
          : "size-[42px] text-[14px]"
      }`}
    >
      {photo ? (
        <img
          src={photo}
          alt={`${name}'s profile`}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

export default function AdminUserMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const [profile, setProfile] = useState({
    name: "Admin User",
    photo: "",
  });

  useEffect(() => {
    function synchronizeProfile() {
      const saved = readProfile();

      setProfile({
        name: saved?.name || "Admin User",
        photo: saved?.photo || "",
      });
    }

    synchronizeProfile();

    window.addEventListener(
      "pinnor-admin-profile-updated",
      synchronizeProfile
    );

    window.addEventListener("storage", synchronizeProfile);

    return () => {
      window.removeEventListener(
        "pinnor-admin-profile-updated",
        synchronizeProfile
      );

      window.removeEventListener("storage", synchronizeProfile);
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape" && !loggingOut) {
        setOpen(false);
        setDialog(null);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [loggingOut]);

  function openDialog(type) {
    setOpen(false);
    setLogoutError("");
    setDialog(type);
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        throw new Error(
          result?.message || "Unable to log out. Please try again."
        );
      }

      setDialog(null);

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error?.message || "Unable to log out. Please try again."
      );
      setLoggingOut(false);
    }
  }

  return (
    <>
      <div ref={menuRef} className="relative">
        <button
          type="button"
          aria-label="Admin user menu"
          aria-expanded={open}
          aria-haspopup="true"
          onClick={() => setOpen((value) => !value)}
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-[#f5f7f5]"
        >
          <Avatar photo={profile.photo} name={profile.name} />

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-[140px] truncate text-[13px] font-bold leading-4 text-[#222]">
              {profile.name}
            </p>

            <p className="mt-0.5 text-[11px] text-[#666]">
              Administrator
            </p>
          </div>

          <ChevronDown
            className={`size-4 text-[#333] transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div className="absolute right-0 top-[calc(100%+12px)] z-[100] w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-[18px] border border-[#d8d8d8] bg-white shadow-[0_12px_36px_rgba(0,0,0,0.12)]">
            <div className="flex items-center gap-4 px-5 py-6">
              <Avatar
                photo={profile.photo}
                name={profile.name}
                size="large"
              />

              <div className="min-w-0">
                <p className="truncate text-[19px] font-bold text-[#393939]">
                  {profile.name}
                </p>

                <span className="mt-2 inline-flex rounded-full bg-[#d9f7e6] px-3 py-1 text-[13px] font-medium text-[#099f49]">
                  Administrator
                </span>
              </div>
            </div>

            <div className="border-t border-[#d8d8d8]" />

            <nav
              className="px-3 py-4"
              aria-label="Admin account links"
            >
              <Link
                href="/admin/profile"
                onClick={() => setOpen(false)}
                className="flex items-center gap-4 rounded-[10px] px-4 py-3 text-[15px] font-medium text-[#666] transition hover:bg-[#eff9f3] hover:text-[#0a9f49]"
              >
                <UserRound className="size-[21px]" />
                My Profile
              </Link>

              <Link
                href="/admin/settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-4 rounded-[10px] px-4 py-3 text-[15px] font-medium text-[#666] transition hover:bg-[#eff9f3] hover:text-[#0a9f49]"
              >
                <Settings2 className="size-[21px]" />
                Settings
              </Link>

              <button
                type="button"
                onClick={() => openDialog("support")}
                className="flex w-full items-center gap-4 rounded-[10px] px-4 py-3 text-left text-[15px] font-medium text-[#666] transition hover:bg-[#eff9f3] hover:text-[#0a9f49]"
              >
                <CircleHelp className="size-[21px]" />
                Help &amp; Support
              </button>
            </nav>

            <div className="border-t border-[#d8d8d8]" />

            <div className="px-3 py-3">
              <button
                type="button"
                onClick={() => openDialog("logout")}
                className="flex w-full items-center gap-4 rounded-[10px] px-4 py-3 text-left text-[15px] font-medium text-[#f15c4c] transition hover:bg-[#fff0ef]"
              >
                <LogOut className="size-[21px]" />
                Log out
              </button>
            </div>
          </div>
        )}
      </div>

      {dialog && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 px-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !loggingOut
            ) {
              setDialog(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-menu-dialog-title"
            className="w-full max-w-[420px] rounded-[17px] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="admin-menu-dialog-title"
                className="text-[20px] font-bold text-[#222]"
              >
                {dialog === "support"
                  ? "Help & Support"
                  : "Admin Logout"}
              </h2>

              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setDialog(null)}
                aria-label="Close dialog"
                className="rounded-md p-1 text-[#666] hover:bg-[#f2f2f2] disabled:opacity-50"
              >
                <X className="size-5" />
              </button>
            </div>

            {dialog === "support" ? (
              <p className="mt-4 text-[14px] leading-6 text-[#666]">
                Need assistance with Pinnor?
                Contact your Pinnor project administrator
                through your team's existing support channel.
                A dedicated support service can be connected later.
              </p>
            ) : (
              <>
                <p className="mt-4 text-[14px] leading-6 text-[#666]">
                  Are you sure you want to log out of your
                  administrator account?
                </p>

                {logoutError && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-[13px] text-red-600">
                    {logoutError}
                  </p>
                )}
              </>
            )}

            <div className="mt-6 flex justify-end gap-3">
              {dialog === "support" ? (
                <button
                  type="button"
                  onClick={() => setDialog(null)}
                  className="rounded-[8px] bg-[#0cad4a] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#099843]"
                >
                  Close
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={() => setDialog(null)}
                    className="rounded-[8px] border border-gray-200 px-5 py-2.5 text-[13px] font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="rounded-[8px] bg-[#f15c4c] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#dc493a] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loggingOut ? "Logging out..." : "Yes, log out"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
