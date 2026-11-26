import ServiceCard from "./ServiceCard";

export default function ServiceList({ services = [] }) {
  if (!services.length) {
    return (
      <p className="text-sm text-muted">
        No service information is currently available.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
        />
      ))}
    </div>
  );
}
