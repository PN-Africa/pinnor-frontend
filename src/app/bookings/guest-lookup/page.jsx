
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import GuestBookingLookup from "@/components/booking/GuestBookingLookup";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Find Your Booking | Pinnor",
  description:
    "Find your Pinnor guest appointment using your booking reference and email address.",
};

export default async function GuestLookupPage() {
  const cookieStore = await cookies();

  // Registered users should use My Appointments.
  if (cookieStore.has("pinnor_access")) {
    redirect("/bookings");
  }

  return (
    <>
      <main className="bg-white pt-[90px]">
        <GuestBookingLookup />
      </main>

      <Footer />
    </>
  );
}
