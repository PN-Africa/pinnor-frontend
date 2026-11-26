
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Search,
  Stethoscope,
  RefreshCw,
} from "lucide-react";

import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";

export default function SelectProviderPage() {
  const {
    providers: backendProviders = [],
    loading,
    errors,
    refresh,
  } = usePinnorAdminData();

  const [mode, setMode] = useState("service");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    setMode(
      params.get("mode") === "availability"
        ? "availability"
        : "service"
    );
  }, []);

  const providers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return backendProviders
      .filter((provider) => {
        if (!provider?.id) return false;

        const status = String(
          provider.status || ""
        ).toLowerCase();

        return status !== "inactive" && status !== "deleted";
      })
      .filter((provider) => {
        const name =
          provider.name ||
          provider.full_name ||
          provider.fullName ||
          provider.title ||
          "";

        const specialty =
          provider.specialty ||
          provider.speciality ||
          provider.type ||
          "";

        return (
          !query ||
          String(name).toLowerCase().includes(query) ||
          String(specialty).toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const nameA =
          a.name || a.full_name || a.fullName || a.title || "";

        const nameB =
          b.name || b.full_name || b.fullName || b.title || "";

        return String(nameA).localeCompare(String(nameB));
      });
  }, [backendProviders, search]);

  const isAvailability = mode === "availability";

  function getProviderName(provider) {
    return (
      provider.name ||
      provider.full_name ||
      provider.fullName ||
      provider.title ||
      "Unnamed Provider"
    );
  }

  function getInitials(name) {
    return String(name)
      .replace(/^Dr\.?\s*/i, "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-9">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-[14px] text-[#0cad4a]"
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Link>

      <div className="mt-8 flex items-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-[14px] bg-[#e7faf0] text-[#0cad4a]">
          {isAvailability ? (
            <CalendarDays className="size-7" />
          ) : (
            <Stethoscope className="size-7" />
          )}
        </div>

        <div>
          <h1 className="text-[29px] font-bold text-[#111]">
            {isAvailability
              ? "Add Availability"
              : "Assign Services"}
          </h1>

          <p className="mt-1 text-[14px] text-[#777]">
            Select an existing provider or facility to continue.
          </p>
        </div>
      </div>

      <div className="relative mt-8 max-w-[550px]">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#888]" />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search providers or facilities..."
          className="h-[54px] w-full rounded-[10px] border border-[#ccc] bg-white pl-12 pr-4 outline-none focus:border-[#0cad4a]"
        />
      </div>

      {errors?.providers && (
        <div className="mt-6 rounded-[10px] border border-red-200 bg-red-50 p-4 text-[14px] text-red-700">
          <p className="font-semibold">
            Unable to load backend providers.
          </p>

          <p className="mt-1">{errors.providers}</p>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="mt-3 inline-flex items-center gap-2 font-semibold text-[#0cad4a] disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${loading ? "animate-spin" : ""}`}
            />
            Try again
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-4">
        {providers.map((provider) => {
          const query = new URLSearchParams({
            mode,
            providerId: String(provider.id),
          });

          const name = getProviderName(provider);

          return (
            <Link
              key={provider.id}
              href={`/admin/providers/new?${query.toString()}`}
              className="flex items-center gap-4 rounded-[14px] border border-[#d6d6d6] bg-white p-5 transition hover:border-[#0cad4a] hover:bg-[#f7fcf9]"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#e7faf0] text-[18px] font-bold text-[#0cad4a]">
                {getInitials(name) || "P"}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-[#222]">
                  {name}
                </h2>

                <p className="mt-1 text-[13px] text-[#777]">
                  {provider.specialty ||
                    provider.speciality ||
                    provider.type ||
                    "Healthcare Provider"}
                </p>
              </div>

              <ArrowRight className="size-5 shrink-0 text-[#0cad4a]" />
            </Link>
          );
        })}

        {loading && (
          <p className="text-[14px] text-[#777]">
            Loading providers from the backend...
          </p>
        )}

        {!loading &&
          !errors?.providers &&
          providers.length === 0 && (
            <div className="rounded-[12px] border border-[#ddd] p-10 text-center text-[#777]">
              No backend providers found.
            </div>
          )}
      </div>
    </main>
  );
}
