import dynamic from "next/dynamic";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Speakers from "../components/Speakers";
import StudentGuide from "../components/StudentGuide";
import FAQ from "../components/FAQ";
import Contact from "../components/Contact";

const Register = dynamic(() => import("../components/Register"), {
  loading: () => (
    <section
      id="register"
      className="border-t border-[#D8C7B5] bg-[#EAE0D5] px-4 py-12 md:px-6 md:py-28"
    />
  ),
});

export const revalidate = 3600;

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#EAE0D5] text-[#3D2B1F]">
      <Navbar />
      <Hero />
      <Speakers />
      <StudentGuide />
      <FAQ />
      <Register />
      <Contact />

    </main>
  );
}
