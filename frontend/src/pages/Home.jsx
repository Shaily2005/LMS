import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import StatsSection from "../components/StatsSection";
import FeaturedCourses from "../components/FeaturedCourses";
import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    // Give the page a tick to render before scrolling, since Link
    // navigation doesn't trigger the browser's native hash-scroll.
    const id = location.hash.replace("#", "");
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 100);
    return () => clearTimeout(timer);
  }, [location.hash]);

  return (
    <>
      <Navbar />

      <HeroSection />

      <StatsSection />

      <FeaturedCourses />

      <WhyChooseUs />

      <Testimonials />

      <Footer />
    </>
  );
}