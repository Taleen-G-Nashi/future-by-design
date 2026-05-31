import SpeakerCard from "./SpeakerCard";

const speakers = [
  {
    theme: "Women in Law & Justice",
    name: "Dr. Hidab Zebian",
    image: "/images/hidab.jpg",
    icon: "👩‍⚖️",
  },
  {
    theme: "Women in Public Leadership",
    name: "Rola Tabesh",
    image: "/images/rola.jpg",
    icon: "🏛️",
  },
  {
    theme: "Women in Healthcare & Business Leadership",
    name: "Hanadi Nahas",
    image: "/images/hanadi.jpg",
    icon: "🩺",
  },
  {
    theme: "Women in Architecture & Community Design",
    name: "Sarah Kattan",
    image: "/images/sarah.jpg",
    icon: "🏙️",
  },
  {
    theme: "Women in Business",
    name: "Reine Mtelej",
    image: "/images/reine.jpg",
    icon: "🚀",
  },
];

export default function Speakers() {
  return (
   <section id="speakers" className="border-t border-[#D8C7B5] px-4 py-12 md:px-6 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center md:mb-14">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
            Meet Our Speakers
          </p>

          <h2 className="font-serif text-5xl md:text-6xl text-[#3D2B1F]">
            Guest Speakers
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 md:gap-6">
          {speakers.map((speaker) => (
            <SpeakerCard key={speaker.name} {...speaker} />
          ))}
        </div>
      </div>
    </section>
  );
}