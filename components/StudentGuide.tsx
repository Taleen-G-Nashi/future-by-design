const guideItems = [
  {
    title: "Prepare",
    text: "Prepare thoughtful questions for the speakers and reflect on what you hope to learn from their experiences and journeys.",
  },
  {
    title: "Connect",
    text: "Be ready to engage during the Q&A sessions and conversations to make the most out of the experience and build meaningful connections.",
  },
  {
    title: "Lead Forward",
    text: "Take your next act of leadership — whether it’s speaking up, starting something meaningful, supporting others, or creating positive change in your community.",
  },
];

export default function StudentGuide() {
  return (
    <section
      id="student-guide"
      className="border-t border-[#D8C7B5] px-6 py-12 md:py-24"
    >
      <div className="mx-auto max-w-7xl">
        
        {/* Heading */}
        <div className="mb-16 text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#B8860B]">
            Student Guide
          </p>

          <h2 className="font-serif text-5xl text-[#0B376D] md:text-6xl">
            How To Make The Most Of It
          </h2>
        </div>

        {/* Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {guideItems.map((item) => (
            <div
              key={item.title}
              className="rounded-[28px] border border-[#D8C7B5] bg-[#FBF8F2]/80 px-6 py-6 shadow-[0_10px_35px_rgba(11,55,109,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(11,55,109,0.1)] md:px-8 md:py-10"
            >
              <h3 className="font-serif text-3xl text-[#0B376D] md:text-4xl">
                {item.title}
              </h3>

              <div className="my-4 h-px w-14 bg-[#B8860B] md:my-6 md:w-16" />

              <p className="text-sm leading-6 text-[#2F4057] md:text-base md:leading-8">
                 “{item.text}”
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
