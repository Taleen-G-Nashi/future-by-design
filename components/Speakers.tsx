import SpeakerCard from "./SpeakerCard";

const speakers = [
  {
    name: "Dr. & Lawyer Hidab Zebian",
    image: "/images/hidab.jpg",
    title: "Doctor in law, lawyer and former founder of Zee Lawfirm",
    description:
      "A distinguished legal voice with 28 years of experience in public and private law, personal status matters, legal institutions, and advocacy for women's rights, empowerment, and the role of law in advancing justice.",
  },
  {
    name: "Lawyer Rola Tabesh",
    image: "/images/rola.png",
    title: "Lawyer, Former MP & Founder of Tabsh Law Firm",
    description:
      "A lawyer and public leadership figure with experience across law, governance, and parliamentary work, advocating for women's participation in public life.",
  },
  {
    name: "Dr. Hanadi Nahas",
    image: "/images/hanadi.jpg",
    title:
      "Healthcare Market Access & Policy Expert, Women’s Leadership Advocate",
    description:
      "A healthcare strategy leader with over 20 years of experience in market access, health policy, patient access systems, and strategic healthcare development, with a strong voice for women's growth, leadership, and lifelong learning.",
  },
  {
    name: "Arch. Sarah Rita Kattan",
    image: "/images/sarah.jpg",
    title: "Architect, Lecturer & Change by Design Co-Founder",
    description:
      "An architect, educator, and social impact leader bridging architecture, community-centered design, and civic engagement, with work focused on designing innovative spaces that empower people and communities.",
  },
  {
    name: "Eng. Reine Metlej",
    image: "/images/reine.png",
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
