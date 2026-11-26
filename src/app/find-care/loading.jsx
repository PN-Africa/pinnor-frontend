export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-14">
      <div className="animate-pulse">
        <div className="h-4 w-36 rounded bg-gray-200" />
        <div className="mt-4 h-10 w-64 rounded bg-gray-200" />
        <div className="mt-3 h-5 w-full max-w-xl rounded bg-gray-200" />

        <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item}>
              <div className="h-3 w-20 rounded bg-gray-200" />
              <div className="mt-2 h-5 w-32 rounded bg-gray-200" />
            </div>
          ))}
        </div>

        <div className="mt-10 h-8 w-52 rounded bg-gray-200" />

        <div className="mt-6 space-y-5">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-line bg-white p-6"
            >
              <div className="h-5 w-32 rounded bg-gray-200" />
              <div className="mt-3 h-7 w-56 rounded bg-gray-200" />
              <div className="mt-4 h-4 w-44 rounded bg-gray-200" />
              <div className="mt-2 h-4 w-32 rounded bg-gray-200" />

              <div className="mt-6 border-t border-line pt-5">
                <div className="h-5 w-24 rounded bg-gray-200" />
                <div className="mt-4 h-12 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
