export default function AvailabilitySlots({
  slots = [],
  selectedSlot = "",
  onSelect,
}) {
  if (!slots.length) {
    return (
      <div className="rounded-xl bg-gray-50 p-4">
        <p className="text-sm font-medium text-muted">
          No appointment times are currently available.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-semibold text-ink">
        Available times
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {slots.map((slot) => {
          const isSelected = selectedSlot === slot;

          return (
            <button
              key={slot}
              type="button"
              onClick={() => onSelect?.(slot)}
              aria-pressed={isSelected}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                isSelected
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-brand-200 text-brand-700 hover:border-brand-600 hover:bg-brand-50"
              }`}
            >
              {slot}
            </button>
          );
        })}
      </div>
    </div>
  );
}
