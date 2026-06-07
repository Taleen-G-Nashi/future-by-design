import SpeakerCard from "./SpeakerCard";

const speakers = [
  {
    name: "Hidab Zebian",
    image: "/images/hidab.webp",
    title: "Women in Lebanese Law & Justice",
    description:
      "A distinguished legal voice with 28 years of experience in public and private law, personal status matters, rights, and legal institutions, committed to women's rights, empowerment, self-advocacy, and the role of law in advancing justice.",
  },
  {
    name: "Rola Tabesh",
    image: "/images/rola.webp",
    title: "Lawyer, Former MP & Founder of Tabsh Law Firm",
    description:
      "A lawyer and public leadership figure with experience across law, governance, and parliamentary work, advocating for women's participation in public life.",
  },
  {
    name: "Hanadi Nahas",
    image: "/images/hanadi.webp",
    title:
      "Healthcare Market Access & Policy Expert, Women’s Leadership Advocate",
    description:
      "A healthcare strategy leader with over 20 years of experience in market access, health policy, patient access systems, and strategic healthcare development, with a strong voice for women's growth, leadership, and lifelong learning.",
  },
  {
    name: "Sarah Rita Kattan",
    image: "/images/sarah.webp",
    title: "Architect, Lecturer & Change by Design Co-Founder",
    description:
      "An architect, educator, and social impact leader bridging architecture, community-centered design, and civic engagement, with work focused on designing innovative spaces that empower people and communities.",
  },
  {
    name: "Eng. Reine Metlej",
    image: "/images/reine.webp",
    title: "Business Coach & Sustainability Consultant\nForbes 30 Under 30 Honoree",
    description:
      "A business and sustainability consultant supporting startups, MSMEs, and impact-driven organizations across innovation, ESG, and sustainable development.",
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
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#B8860B]">
            Meet Our Speakers
          </p>

          <h2 className="font-serif text-5xl text-[#0B376D] md:text-6xl">
            Guest Speakers
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 lg:grid-cols-5">
          {speakers.map((speaker) => (
            <SpeakerCard key={speaker.name} {...speaker} />
          ))}
        </div>
      </div>
    </section>
  );
}
