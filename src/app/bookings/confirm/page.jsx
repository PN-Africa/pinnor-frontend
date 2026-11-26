import BookingConfirmation from "@/components/booking/BookingConfirmation";
import BookingSuccessPopup from "@/components/booking/BookingSuccessPopup";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Booking Confirmation | Pinnor",
  description: "Review your Pinnor appointment booking details.",
};

export default function ConfirmPage() {
  return (
    <>
      <main className="bg-white pt-[90px]">
        <BookingConfirmation />
      </main>

      <BookingSuccessPopup />
      <Footer />
    </>
  );
}
