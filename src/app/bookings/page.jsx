import MyAppointments from "@/components/appointments/MyAppointments";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "My Appointments | Pinnor",
};

export default function BookingsPage() {
  return (
    <>
      <main className="bg-white pt-[90px]">
        <MyAppointments />
      </main>

      <Footer />
    </>
  );
}
