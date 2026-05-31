const contactEmail = "futurebydesignforum@outlook.com";

export default function Contact() {
  return (
    <>
      {/* Mobile-only compact contact box */}
      <section
        id="contact"
        className="border-t border-[#D8C7B5] bg-[#EAE0D5] px-4 py-6 md:hidden"
      >
        <a
          href={`mailto:${contactEmail}`}
          className="block rounded-2xl border border-[#D8C7B5] bg-[#F7F1EA] px-5 py-4 text-center text-sm font-semibold uppercase tracking-wide text-[#3D2B1F] shadow-[0_8px_25px_rgba(61,43,31,0.04)]"
        >
          Contact Support
        </a>
      </section>

      {/* Desktop contact section */}
      <section className="hidden border-t border-[#D8C7B5] px-6 py-24 md:block">
        <div className="mx-auto max-w-4xl rounded-[32px] border border-[#D8C7B5] bg-[#F7F1EA]/70 px-8 py-14 text-center shadow-[0_10px_35px_rgba(61,43,31,0.04)] md:px-16">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
            Contact
          </p>

          <h2 className="font-serif text-5xl text-[#3D2B1F]">
            Need Support?
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-7 text-[#5C4A3D]">
            For questions about registration, confirmation, or event details,
            please contact the event team.
          </p>

          <a
            href={`mailto:${contactEmail}`}
            className="mt-8 inline-block rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#F5EFE8] transition hover:bg-[#5C4A3D]"
          >
            {contactEmail}
          </a>
        </div>
      </section>
    </>
  );
}