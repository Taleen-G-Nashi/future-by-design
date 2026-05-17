const themes = [
  "Women in Law",
  "Women in Leadership",
  "Women in Social Impact",
  "Women in Architecture",
  "Women in Business",
];

export default function Themes() {
  return (
    <section id="themes" className="px-8 py-24 border-t border-[#D8C7B5]">
      <div className="max-w-6xl mx-auto text-center">
        <p className="uppercase tracking-[0.3em] text-sm text-[#B79B7B] mb-4">
          Themes
        </p>

        <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-14 leading-tight">
          Five Conversations. One Future.
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {themes.map((theme) => (
            <div
              key={theme}
              className="border border-[#D8C7B5] bg-[#EFE5DA] px-6 py-12 min-h-[260px] flex items-center justify-center"
            >
              <h3 className="font-serif text-2xl leading-snug">{theme}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}