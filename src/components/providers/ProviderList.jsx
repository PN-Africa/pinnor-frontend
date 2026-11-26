import Link from "next/link";
import ProviderCard from "./ProviderCard";

export default function ProviderList({ providers }) {
  if (!providers.length) {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 text-center">
        <h3 className="text-lg font-semibold text-ink">
          No providers found
        </h3>

        <p className="mx-auto mt-2 max-w-md text-muted">
          We couldn&apos;t find a provider matching your search.
          Try another specialty or location.
        </p>

        <Link
          href="/#find-care"
          className="mt-5 inline-flex font-semibold text-brand-600 hover:underline"
        >
          Change your search
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      {providers.map((provider) => (
        <ProviderCard
          key={provider.id}
          provider={provider}
        />
      ))}
    </div>
  );
}
