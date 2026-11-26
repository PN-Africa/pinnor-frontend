import { ChevronDown } from "lucide-react";

/** Shared look for every form control (selects, date inputs). */
export const controlClass =
  "h-12 w-full rounded-lg border border-line bg-white px-3.5 text-base text-ink shadow-sm transition " +
  "hover:border-brand-500 focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100";

export function FieldLabel({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="text-sm font-medium text-muted">
      {children}
    </label>
  );
}

/**
 * Labelled select. `options` can be plain strings or { value, label } objects.
 * Pass `placeholder` to add an empty first option.
 */
export default function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  describedBy,
}) {
  const items = options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );

  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <select
          id={id}
          name={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={describedBy}
          className={`${controlClass} appearance-none pr-10`}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-muted"
        />
      </div>
    </div>
  );
}
