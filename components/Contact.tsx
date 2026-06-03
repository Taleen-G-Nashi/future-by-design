const contactEmail = "futurebydesignforum@outlook.com";

export default function Contact() {
  return (
    <>
      {/* Mobile-only compact contact box */}
      <section
        id="contact"
        className="border-t border-[#D8C7B5] bg-[#F8F5EF] px-4 py-6 md:hidden"
      >
        <a
          href={`mailto:${contactEmail}`}
          className="block rounded-2xl border border-[#0B376D] bg-[#FBF8F2] px-5 py-4 text-center text-sm font-semibold uppercase tracking-wide text-[#0B376D] shadow-[0_8px_25px_rgba(11,55,109,0.08)]"
        >
          Contact Support
        </a>
      </section>

      {/* Desktop contact section */}
      <section className="hidden border-t border-[#D8C7B5] px-6 py-24 md:block">
        <div className="mx-auto max-w-4xl rounded-[32px] border border-[#D8C7B5] bg-[#FBF8F2]/80 px-8 py-14 text-center shadow-[0_10px_35px_rgba(11,55,109,0.06)] md:px-16">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#B8860B]">
            Contact
          </p>

          <h2 className="font-serif text-5xl text-[#0B376D]">
            Need Support?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-7 text-[#2F4057]">
            For questions about registration, confirmation, or event details,
            please contact the event team.
          </p>

          <a
            href={`mailto:${contactEmail}`}
            className="mt-8 inline-block rounded-full border border-[#B8860B] bg-[#B8860B] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#FFF9F0] transition hover:bg-[#9A6B08]"
          >
            Contact Support
          </a>
        </div>
      </section>
    </>
  );
}
