import { Suspense } from "react";
import PatientInformationForm from "@/components/booking/PatientInformationForm";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Patient Information | Pinnor",
};

export default function PatientInformationPage() {
  return (
    <>
      <main className="bg-white pt-[90px]">
        <Suspense
          fallback={
            <div className="site-frame min-h-[400px] py-12">
              <p className="text-[#707070]">
                Loading patient information...
              </p>
            </div>
          }
        >
          <PatientInformationForm />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
