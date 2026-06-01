import SpeakerCard from "./SpeakerCard";

const speakers = [
  {
    name: "Dr. Hidab Zebian",
    image: "/images/hidab.jpg",
    title: "Professional Lawyer & Doctor in Public Law",
    description:
      "A distinguished legal voice in public law, rights, and legal institutions, with a strong commitment to women's rights, self-advocacy, and the role of law in advancing justice.",
  },
  {
    name: "Rola Tabesh Jaroudi",
    image: "/images/rola.jpg",
    title: "Lawyer, Former MP & Founder of Tabsh Law Firm",
    description:
      "A legal and public leadership figure with experience across law, parliamentary work, governance, and institutional decision-making, bringing a strong perspective on women's participation in public life.",
  },
  {
    name: "Hanadi Nahas",
    image: "/images/hanadi.jpg",
    title: "Founder, Healthcare Strategist & Public Policy Expert",
    description:
      "Former Founder & GM of AccessCore, with over 20 years of experience in market access, health policy, patient access systems, and strategic healthcare development across Lebanon and the region.",
  },
  {
    name: "Sarah Rita Kattan",
    image: "/images/sarah.jpg",
    title: "Architect, AUB Lecturer & Community Design Leader",
    description:
      "An architect, educator, and social impact leader bridging architecture, community-centered design, and civic engagement, with work focused on designing spaces that empower people and communities.",
  },
  {
    name: "Reine Metlej",
    image: "/images/reine.jpg",
    title: "Forbes 30 Under 30 Honoree & Sustainability Consultant",
    description:
      "A business and sustainability consultant, former Advisor to Lebanon's Minister of Industry, and award-winning entrepreneur working across startups, MSMEs, innovation, ESG, and sustainable development.",
  },
];

export default function Speakers() {
  return (
    <section
      id="speakers"
      className="border-t border-[#D8C7B5] px-4 py-12 md:px-6 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center md:mb-14">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
            Meet Our Speakers
          </p>

          <h2 className="font-serif text-5xl text-[#3D2B1F] md:text-6xl">
            Guest Speakers
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-5">
          {speakers.map((speaker) => (
            <SpeakerCard key={speaker.name} {...speaker} />
          ))}
        </div>
      </div>
    </section>
  );
}
