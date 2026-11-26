"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import SelectField, { controlClass, FieldLabel } from "@/components/common/SelectField";
import { LOCATIONS, SPECIALTIES, TIME_PREFERENCES } from "@/lib/options";

const EMPTY_FORM = { specialty: "", location: "", date: "", time: "" };

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * Find Care search form. Week 3: collects the search and opens /find-care with the
 * criteria in the URL. Week 4: that page turns the criteria into real results.
 */
export default function FindCare() {
  const router = useRouter();
  const dateRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  // Set the earliest selectable date in the browser, so it follows the visitor's own calendar day.
  useEffect(() => {
    if (dateRef.current) dateRef.current.min = todayIso();
  }, []);

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
  };

  function handleSubmit(event) {
    event.preventDefault();

    if (!form.specialty && !form.location) {
      setError("Choose a specialty or a location to search.");
      return;
    }
    if (form.date && form.date < todayIso()) {
      setError("Pick today's date or a later one.");
      return;
    }

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(form)) {
      if (value) params.set(key, value);
    }
    router.push(`/find-care?${params.toString()}`);
  }

  return (
    <section
      id="find-care"
      aria-labelledby="find-care-heading"
      className="relative z-10 mx-auto -mt-12 w-full max-w-6xl scroll-mt-24 px-5 pb-16"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-line bg-white p-5 shadow-lg shadow-brand-900/5 sm:p-7"
      >
        <h2 id="find-care-heading" className="text-xl font-semibold text-ink">
          Find care
        </h2>
        <p className="mt-1 text-muted">Tell us what you need and we&apos;ll show who has space.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SelectField
            id="specialty"
            label="Specialty"
            value={form.specialty}
            onChange={update("specialty")}
            options={SPECIALTIES}
            placeholder="Any specialty"
            describedBy={error ? "find-care-error" : undefined}
          />
          <SelectField
            id="location"
            label="Location"
            value={form.location}
            onChange={update("location")}
            options={LOCATIONS}
            placeholder="Any location"
            describedBy={error ? "find-care-error" : undefined}
          />
          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="date">Date</FieldLabel>
            <input
              ref={dateRef}
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={(event) => update("date")(event.target.value)}
              className={controlClass}
            />
          </div>
          <SelectField
            id="time"
            label="Time of day"
            value={form.time}
            onChange={update("time")}
            options={TIME_PREFERENCES}
          />
        </div>

        {error && (
          <p id="find-care-error" role="alert" className="mt-4 font-medium text-warn-600">
            {error}
          </p>
        )}

        <div className="mt-5 flex sm:justify-end">
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-8 font-semibold text-white transition-colors hover:bg-brand-700 sm:w-auto"
          >
            <Search aria-hidden="true" className="size-5" />
            Search
          </button>
        </div>
      </form>
    </section>
  );
}
