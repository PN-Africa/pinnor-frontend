
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Heart,
  Mail,
  MapPin,
  Phone,
  Plus,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
} from "react-icons/fa6";

// ============================================================
// FIND CARE LINKS
// ============================================================

const FIND_CARE_LINKS = [
  { label: "Find a Facility", href: "/find-care" },
  { label: "Gynecologists", href: "/find-care" },
  { label: "General Practitioners", href: "/find-care" },
  { label: "Pediatricians", href: "/find-care" },
];

// ============================================================
// PINNOR LINKS
// ============================================================

const PINNOR_LINKS = [
  { label: "Home", href: "/" },
  { label: "Bookings", href: "/bookings" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// ============================================================
// FOOTER
// ============================================================

export default function Footer() {
  const [signedIn, setSignedIn] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  // ==========================================================
  // CHECK REAL AUTHENTICATION
  // ==========================================================

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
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
  }, []);

  // ==========================================================
  // BOOKINGS DESTINATION
  // ==========================================================

  // Registered patients use My Appointments.
  // Guests use the guest booking lookup page.
  //
  // Use real authentication state rather
  // than the most recent booking mode.

  const bookingsHref =
    authReady && signedIn
      ? "/bookings"
      : "/bookings/guest-lookup";

  function resolveFooterHref(item) {
    if (item.label === "Bookings") {
      return bookingsHref;
    }

    return item.href;
  }

  // ==========================================================
  // FOOTER INTERFACE
  // ==========================================================

  return (
    <footer className="relative overflow-hidden bg-[#a8edc0] text-[#424242]">

      {/* ==========================================
          LARGE BACKGROUND WORD
      ========================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-55px] left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[210px] font-extrabold leading-none tracking-[-10px] text-white/15 lg:block xl:text-[250px]"
      >
        Pinnor
      </div>

      <div className="site-frame relative py-12 sm:py-14 lg:py-16">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.75fr_0.65fr_1fr] lg:gap-12">

          {/* ======================================
              BRAND
          ====================================== */}

          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3"
            >
              <div className="relative flex size-11 items-center justify-center">
                <Heart
                  className="absolute size-full fill-[#0cad4a] text-[#0cad4a]"
                  strokeWidth={1.4}
                  aria-hidden="true"
                />

                <Plus
                  className="relative z-10 size-[18px] text-white"
                  strokeWidth={4}
                  aria-hidden="true"
                />
              </div>

              <span className="text-[30px] font-extrabold tracking-[-1px] text-black">
                Pinnor
              </span>
            </Link>

            <p className="mt-5 max-w-[330px] text-[16px] leading-6 text-[#545454]">
              Book appointments with trusted doctors,
              specialists and healthcare facilities,
              all in one place. Less waiting, more care.
            </p>

            {/* ==================================
                SOCIAL MEDIA
            ================================== */}

            <div className="mt-6 flex items-center gap-4">

              <a
                href="#"
                aria-label="Facebook"
                className="flex size-8 items-center justify-center rounded-full bg-[#1877f2] text-white transition hover:-translate-y-0.5"
              >
                <FaFacebookF className="size-4" />
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="flex size-8 items-center justify-center rounded-[8px] bg-[#e1306c] text-white transition hover:-translate-y-0.5"
              >
                <FaInstagram className="size-[18px]" />
              </a>

              <a
                href="#"
                aria-label="TikTok"
                className="flex size-8 items-center justify-center rounded-full bg-black text-white transition hover:-translate-y-0.5"
              >
                <FaTiktok className="size-[17px]" />
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="flex size-8 items-center justify-center rounded-[5px] bg-[#0a66c2] text-white transition hover:-translate-y-0.5"
              >
                <FaLinkedinIn className="size-[17px]" />
              </a>

            </div>
          </div>

          {/* ======================================
              FIND CARE
          ====================================== */}

          <div>
            <h3 className="text-[16px] font-extrabold uppercase text-black">
              Find Care
            </h3>

            <div className="mt-5 flex flex-col gap-3.5">
              {FIND_CARE_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="w-fit text-[16px] text-[#505050] transition hover:text-[#0cad4a]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* ======================================
              PINNOR
          ====================================== */}

          <div>
            <h3 className="text-[16px] font-extrabold uppercase text-black">
              Pinnor
            </h3>

            <div className="mt-5 flex flex-col gap-3.5">
              {PINNOR_LINKS.map((item) => {
                const href =
                  resolveFooterHref(item);

                return (
                  <Link
                    key={item.label}
                    href={href}
                    className="w-fit text-[16px] text-[#505050] transition hover:text-[#0cad4a]"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* ======================================
              CONTACT
          ====================================== */}

          <div>
            <h3 className="text-[16px] font-extrabold uppercase text-black">
              Get In Touch
            </h3>

            <div className="mt-5 flex flex-col gap-4 text-[16px] text-[#505050]">

              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 size-5 shrink-0 text-black"
                  aria-hidden="true"
                />

                <span>Lagos, Nigeria</span>
              </div>

              <a
                href="tel:+2347005725725"
                className="flex items-center gap-3 transition hover:text-[#0cad4a]"
              >
                <Phone
                  className="size-5 shrink-0 text-black"
                  aria-hidden="true"
                />

                <span>+2347005725725</span>
              </a>

              <a
                href="mailto:info@pinnor.com.ng"
                className="flex items-center gap-3 transition hover:text-[#0cad4a]"
              >
                <Mail
                  className="size-5 shrink-0 text-black"
                  aria-hidden="true"
                />

                <span className="break-all">
                  info@pinnor.com.ng
                </span>
              </a>

            </div>
          </div>

        </div>

        {/* ======================================
            BOTTOM
        ====================================== */}

        <div className="mt-10 border-t border-black/40 pt-5">
          <div className="flex flex-col gap-3 text-[14px] text-black sm:flex-row sm:items-center sm:justify-between">

            <p>
              © 2026 Pinnor. All rights reserved.
            </p>

            <p className="font-medium">
              MADE FOR YOU ✧
            </p>

          </div>
        </div>

      </div>
    </footer>
  );
}
