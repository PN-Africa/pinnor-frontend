import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import OurServices from "@/components/home/OurServices";
import WhyPinnor from "@/components/home/WhyPinnor";
import PartnerFacility from "@/components/home/PartnerFacility";
import Testimonials from "@/components/home/Testimonials";
import FinalCTA from "@/components/home/FinalCTA";
import Footer from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <OurServices />
      <WhyPinnor />
      <PartnerFacility />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </>
  );
}
