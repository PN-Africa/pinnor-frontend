import AvailabilityManager from "@/components/admin/AvailabilityManager";

export const metadata = {
  title: "Appointment Availability | Pinnor Admin",
};

export default function AvailabilityPage() {
  return (
    <div className="px-7 py-10 lg:px-10 xl:px-[38px]">
      <AvailabilityManager />
    </div>
  );
}
