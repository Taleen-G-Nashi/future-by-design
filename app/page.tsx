import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Speakers from "../components/Speakers";
import Register from "../components/Register";
import StudentGuide from "../components/StudentGuide";
import FAQ from "../components/FAQ";
import Contact from "../components/Contact";


export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#EAE0D5] text-[#3D2B1F]">
      <Navbar />
      <Hero />
      <Speakers />
      <StudentGuide />
      <FAQ />
      <Register/>
      <Contact />

    </main>
  );
}