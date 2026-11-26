
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  Heart,
  Menu,
  Plus,
  X,
} from "lucide-react";

// ============================================================
// NAVIGATION LINKS
// ============================================================

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Care", href: "/find-care" },
  { label: "Bookings", href: "/bookings" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const AUTH_ROUTES = [
  "/login",
  "/signup",
  "/verify-email",
];

// ============================================================
// NAVBAR
// ============================================================

export default function Navbar() {
  const pathname = usePathname();
  const menuRef = useRef(null);

  const [signedIn, setSignedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

  const isHomePage = pathname === "/";

  const isAuthPage = AUTH_ROUTES.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );

  const isAdminPage =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  // ==========================================================
  // CHECK REAL SUPABASE AUTHENTICATION SESSION
  // ==========================================================

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      setAuthReady(false);

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        const result = await response
          .json()
          .catch(() => null);

        if (!active) return;

        setSignedIn(
          response.ok &&
          result?.authenticated === true
        );
      } catch {
        if (active) {
          setSignedIn(false);
        }
      } finally {
        if (active) {
          setAuthReady(true);
        }
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [pathname]);

  // ==========================================================
  // AUTHENTICATION-AWARE BOOKINGS DESTINATION
  // ==========================================================

  // Registered patients use the authenticated
  // My Appointments page.
  //
  // Guests use the real guest booking lookup.
  //
  // Do not use booking.bookingMode here:
  // a logged-in patient may have previously
  // completed a booking as a guest.

  // Use the same initial destination during
// server rendering and client hydration.
// After mounting, use verified authentication.

const bookingsHref =
  mounted && authReady && signedIn
    ? "/bookings"
    : "/bookings/guest-lookup";
  function resolveNavHref(item) {
    if (item.label === "Bookings") {
      return bookingsHref;
    }

    return item.href;
  }

  // ==========================================================
  // MOBILE MENU
  // ==========================================================

  function closeMobileMenu() {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  }

  useEffect(() => {
    closeMobileMenu();
  }, [pathname]);

  useEffect(() => {
    function handleScroll() {
      closeMobileMenu();
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  // ==========================================================
  // ACTIVE LINK
  // ==========================================================

  function isActive(href) {
    if (href === "/") {
      return pathname === "/";
    }

    // The guest lookup belongs to the
    // same Bookings navigation section.
    if (
      href === "/bookings" ||
      href === "/bookings/guest-lookup"
    ) {
      return (
        pathname === "/bookings" ||
        pathname.startsWith("/bookings/")
      );
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  // ==========================================================
  // HIDE NAVBAR ON AUTH AND ADMIN PAGES
  // ==========================================================

  if (isAuthPage || isAdminPage) {
    return null;
  }

  const regularLinkClass = isHomePage
    ? "text-white hover:text-[#86efac]"
    : "text-[#171717] hover:text-[#0cad4a]";

  const accountLabel = !authReady
    ? "Checking..."
    : signedIn
      ? "My Appointments"
      : "Login";

  const accountHref =
    authReady && signedIn
      ? "/bookings"
      : "/login";

  // ==========================================================
  // NAVBAR INTERFACE
  // ==========================================================

  return (
    <header
      className={`absolute left-0 right-0 top-0 z-[9999] ${
        isHomePage
          ? "bg-transparent"
          : "bg-white"
      }`}
    >
      <div className="site-frame">
        <nav className="flex h-[90px] items-center justify-between gap-5">

          {/* ==========================================
              LOGO
          ========================================== */}

          <Link
            href="/"
            onClick={closeMobileMenu}
            className="flex shrink-0 items-center gap-2.5"
            aria-label="Pinnor Home"
          >
            <div className="relative flex size-10 items-center justify-center sm:size-[46px]">
              <Heart
                className="absolute size-full fill-[#0cad4a] text-[#0cad4a]"
                strokeWidth={1.4}
                aria-hidden="true"
              />

              <Plus
                className="relative z-10 size-4 text-white sm:size-5"
                strokeWidth={4}
                aria-hidden="true"
              />
            </div>

            <span
              className={`text-[26px] font-extrabold tracking-[-0.8px] sm:text-[32px] ${
                isHomePage
                  ? "text-white"
                  : "text-black"
              }`}
            >
              Pinnor
            </span>
          </Link>

          {/* ==========================================
              DESKTOP NAVIGATION
          ========================================== */}

          <div className="hidden items-center gap-5 lg:flex xl:gap-8">
            {NAV_LINKS.map((item) => {
              const href = resolveNavHref(item);

              const active =
                isActive(href);

              return (
                <Link
                  key={item.label}
                  href={href}
                  aria-current={
                    active
                      ? "page"
                      : undefined
                  }
                  className={`whitespace-nowrap text-[15px] font-medium transition xl:text-[17px] ${
                    active
                      ? "font-semibold text-[#0cad4a] underline decoration-[2px] underline-offset-[6px]"
                      : regularLinkClass
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* ==========================================
              DESKTOP ACTIONS
          ========================================== */}

          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <Link
              href={accountHref}
              className={`whitespace-nowrap text-[15px] font-semibold transition xl:text-[17px] ${
                isHomePage
                  ? "text-white hover:text-[#86efac]"
                  : "text-black hover:text-[#0cad4a]"
              }`}
            >
              {accountLabel}
            </Link>

            <Link
              href="/bookings/doctors"
              className="inline-flex h-[47px] items-center justify-center whitespace-nowrap rounded-[13px] bg-[#0cad4a] px-5 text-[15px] font-semibold text-white transition hover:bg-[#099a42] xl:px-6 xl:text-[17px]"
            >
              Book Appointment
            </Link>
          </div>

          {/* ==========================================
              MOBILE NAVIGATION
          ========================================== */}

          <details
            ref={menuRef}
            className="group relative lg:hidden"
          >
            <summary
              className={`flex size-11 cursor-pointer list-none items-center justify-center rounded-[10px] border transition [&::-webkit-details-marker]:hidden ${
                isHomePage
                  ? "border-white/50 bg-black/20 text-white"
                  : "border-[#ddd] bg-white text-black"
              }`}
            >
              <Menu className="size-6 group-open:hidden" />
              <X className="hidden size-6 group-open:block" />

              <span className="sr-only">
                Toggle navigation menu
              </span>
            </summary>

            {/* BACKDROP */}

            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobileMenu}
              className="fixed inset-0 top-[90px] z-[99997] hidden bg-black/35 group-open:block"
            />

            {/* MOBILE MENU */}

            <div className="fixed left-4 right-4 top-[90px] z-[99999] hidden rounded-[18px] border border-[#e5e5e5] bg-white p-4 shadow-2xl group-open:block sm:left-8 sm:right-8">
              <div className="flex flex-col">

                {NAV_LINKS.map((item) => {
                  const href = resolveNavHref(item);

                  const active =
                    isActive(href);

                  return (
                    <Link
                      key={item.label}
                      href={href}
                      onClick={closeMobileMenu}
                      aria-current={
                        active
                          ? "page"
                          : undefined
                      }
                      className={`rounded-xl px-4 py-3 text-[16px] font-semibold transition ${
                        active
                          ? "bg-[#eefbf3] text-[#0cad4a]"
                          : "text-[#222] hover:bg-[#f4f7f5]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}

                {/* MOBILE ACTIONS */}

                <div className="mt-4 space-y-3 border-t border-[#e5e5e5] pt-4">
                  <Link
                    href={accountHref}
                    onClick={closeMobileMenu}
                    className="flex h-12 w-full items-center justify-center rounded-[12px] border border-[#0cad4a] font-semibold text-[#0cad4a] transition hover:bg-[#eefbf3]"
                  >
                    {accountLabel}
                  </Link>

                  <Link
                    href="/bookings/doctors"
                    onClick={closeMobileMenu}
                    className="flex h-12 w-full items-center justify-center rounded-[12px] bg-[#0cad4a] font-semibold text-white transition hover:bg-[#099a42]"
                  >
                    Book Appointment
                  </Link>
                </div>
              </div>
            </div>
          </details>
        </nav>
      </div>
    </header>
  );
}
