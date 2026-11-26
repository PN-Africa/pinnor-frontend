import BookingsTable from "@/components/admin/BookingsTable";

export const metadata = {
  title: "Bookings | Pinnor Admin",
};

export default function AdminBookingsPage() {
  return (
    <div className="px-7 py-10 lg:px-10 xl:px-[38px]">
      <BookingsTable />
    </div>
  );
}
