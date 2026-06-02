const themes = [
  "Women in Law",
  "Women in Leadership",
  "Women in Social Impact",
  "Women in Architecture",
  "Women in Business",
];

export default function Themes() {
  return (
   <section id="themes" className="border-t border-[#D8C7B5] px-4 py-12 md:px-8 md:py-24">
      <div className="max-w-6xl mx-auto text-center">
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#B8860B]">
          Themes
        </p>

<h2 className="mb-8 font-serif text-4xl leading-tight text-[#0B376D] md:mb-14 md:text-5xl lg:text-6xl">
            Five Conversations. One Future.
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {themes.map((theme) => (
            <div
              key={theme}
              className="flex min-h-[140px] items-center justify-center border border-[#D8C7B5] bg-[#F1E8DC] px-5 py-8 text-[#0B376D] md:min-h-[260px] md:px-6 md:py-12"
            >
              <h3 className="font-serif text-2xl leading-snug">{theme}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
