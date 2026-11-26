import Link from "next/link";
import {
  Building2,
  MapPin,
  Stethoscope,
  UserRound,
} from "lucide-react";

export default function ProviderCard({ provider }) {
  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Provider image placeholder */}
        <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:size-20">
          <UserRound className="size-8 sm:size-10" aria-hidden="true" />
        </div>

        {/* Provider information */}
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-ink">
            {provider.name}
          </h3>

          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <Stethoscope className="size-4 shrink-0" aria-hidden="true" />
            {provider.specialty}
          </p>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <Building2 className="size-4" aria-hidden="true" />
              {provider.facility}
            </span>

            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {provider.location}
            </span>
          </div>
        </div>

        {/* Availability + action */}
        <div className="flex items-center justify-between gap-4 border-t border-line pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
          <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            Available {provider.nextAvailable.toLowerCase()}
          </span>

          <Link
            href={`/find-care/${provider.id}`}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-line px-4 text-sm font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
