import { Clock, Stethoscope } from "lucide-react";

export default function ServiceCard({ service }) {
  return (
    <article className="rounded-xl border border-line bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-brand-600">
            <Stethoscope className="size-4" aria-hidden="true" />

            <h4 className="font-semibold text-ink">
              {service.name}
            </h4>
          </div>

          {service.description && (
            <p className="mt-2 text-sm text-muted">
              {service.description}
            </p>
          )}
        </div>

        {service.duration && (
          <span className="flex shrink-0 items-center gap-1 text-sm text-muted">
            <Clock className="size-4" aria-hidden="true" />
            {service.duration}
          </span>
        )}
      </div>
    </article>
  );
}
