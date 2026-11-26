
"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

const RESOURCES = [
  "providers",
  "services",
  "availability",
];

async function checkResource(resource) {
  try {
    const response = await fetch(
      `/api/pinnor/${resource}`,
      { cache: "no-store" }
    );

    const raw = await response.text();

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }

    const records = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.data?.items)
          ? data.data.items
          : Array.isArray(data?.[resource])
            ? data[resource]
            : null;

    return {
      resource,
      ok: response.ok,
      status: response.status,
      count: records?.length ?? null,
      keys:
        data &&
        typeof data === "object" &&
        !Array.isArray(data)
          ? Object.keys(data)
          : [],
      preview: JSON.stringify(
        records?.[0] ?? data,
        null,
        2
      )?.slice(0, 1800),
    };
  } catch (error) {
    return {
      resource,
      ok: false,
      status: "Network error",
      preview: error.message,
    };
  }
}

export default function ApiTestPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  async function runTests() {
    setLoading(true);

    const next = await Promise.all(
      RESOURCES.map(checkResource)
    );

    setResults(next);
    setLoading(false);
  }

  useEffect(() => {
    runTests();
  }, []);

  return (
    <main className="mx-auto max-w-[1100px] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold">
            Pinnor Backend Connection
          </h1>

          <p className="mt-2 text-[14px] text-[#777]">
            Read-only test of Kelvin's live API.
            No records will be modified.
          </p>
        </div>

        <button
          type="button"
          onClick={runTests}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0cad4a] px-5 py-3 font-semibold text-white disabled:opacity-50"
        >
          <RefreshCw className="size-4" />
          {loading ? "Checking..." : "Test Again"}
        </button>
      </div>

      <div className="mt-8 grid gap-5">
        {results.map((result) => (
          <section
            key={result.resource}
            className="rounded-xl border border-[#ddd] bg-white p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[20px] font-bold capitalize">
                {result.resource}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-[13px] font-semibold ${
                  result.ok
                    ? "bg-[#e7faf0] text-[#0cad4a]"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {result.status}
              </span>
            </div>

            {result.count !== null &&
              result.count !== undefined && (
                <p className="mt-3 text-[14px]">
                  Records: {result.count}
                </p>
              )}

            {result.keys?.length > 0 && (
              <p className="mt-2 text-[13px] text-[#777]">
                Response keys: {result.keys.join(", ")}
              </p>
            )}

            <pre className="mt-4 max-h-[260px] overflow-auto rounded-lg bg-[#f5f5f5] p-4 text-[12px] text-[#333]">
              {result.preview || "Empty response"}
            </pre>
          </section>
        ))}
      </div>
    </main>
  );
}
