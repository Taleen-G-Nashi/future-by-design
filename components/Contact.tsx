export default function Contact() {
  return (
    <section
      id="contact"
      className="border-t border-[#D8C7B5] px-6 py-12 md:py-24"
    >
      <div className="mx-auto max-w-4xl rounded-[32px] border border-[#D8C7B5] bg-[#F7F1EA]/70 px-8 py-14 text-center shadow-[0_10px_35px_rgba(61,43,31,0.04)] md:px-16">
        
        <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
          Contact Support
        </p>

        <h2 className="font-serif text-5xl md:text-6xl text-[#3D2B1F]">
          Need Help?
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#5C4A3D]">
          For registration support, event inquiries, or technical issues,
          please contact the Future By Design organizing team.
        </p>

        <a
            href="mailto:futurebydesignforum@outlook.com"
            className="mt-10 inline-block max-w-full rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-4 py-4 text-[10px] font-semibold uppercase tracking-normal text-[#F5EFE8] shadow-md transition duration-300 hover:scale-105 hover:bg-[#5C4A3D] sm:px-8 sm:text-sm sm:tracking-wide"
        >
        futurebydesignforum@outlook.com
        </a>
      </div>
    </section>
  );
}