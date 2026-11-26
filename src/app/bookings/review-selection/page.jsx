import ReviewSelection from "@/components/booking/ReviewSelection";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Review Selection | Pinnor",
};

export default function ReviewSelectionPage() {
  return (
    <>
      <main className="bg-white pt-[90px]">
        <ReviewSelection />
      </main>

      <Footer />
    </>
  );
}
