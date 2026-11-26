import Link from "next/link";

/** Simple page body for routes that are linked from the navbar but built in later weeks. */
export default function PageShell({ title, children }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-14">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <div className="mt-4 space-y-3 text-lg text-muted">{children}</div>
        <Link
          href="/"
          className="mt-8 inline-flex font-semibold text-brand-600 underline-offset-4 hover:underline"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
