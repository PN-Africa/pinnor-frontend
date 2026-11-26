"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({ reset }) {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-6xl items-center justify-center px-5 py-14">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
        <AlertCircle
          className="mx-auto size-10 text-warn-600"
          aria-hidden="true"
        />

        <h1 className="mt-4 text-2xl font-bold text-ink">
          We couldn&apos;t load care providers
        </h1>

        <p className="mt-2 text-muted">
          Something went wrong while loading provider information.
          Please try again.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>

          <Link
            href="/#find-care"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-line px-5 font-semibold text-ink hover:bg-gray-50"
          >
            Change search
          </Link>
        </div>
      </div>
    </main>
  );
}
