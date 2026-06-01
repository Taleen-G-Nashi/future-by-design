import Image from "next/image";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[78vh] items-center overflow-hidden bg-[#EAE0D5] px-6 pb-14 pt-24 md:min-h-screen md:px-8 md:pb-20 md:pt-36"
    >
      {/* Right-side image */}
      <div className="absolute right-0 top-0 h-full w-full md:w-[55%] opacity-20 md:opacity-100">
        <Image
          src="/images/hero-bg.webp"
          alt="Future By Design visual"
          fill
          priority
          sizes="(min-width: 768px) 55vw, 100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Smooth beige blend */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#EAE0D5] from-[0%] via-[#EAE0D5]/95 via-[42%] to-[#EAE0D5]/10 to-[72%]" />

      {/* Content */}
      <div className="relative z-10 max-w-2xl ml-0 md:ml-10 text-center md:text-left mt-4 md:mt-0">
        
        <h1 className="font-serif text-5xl leading-[0.95] text-[#3D2B1F] md:text-8xl">
          Future
          <br />
          By Design
        </h1>

        <p className="mt-4 font-serif text-2xl italic text-[#9B7653] md:text-5xl">
          Her Vision, Our Future
        </p>

        {/* Desktop line + dot */}
        <div className="hidden md:flex mt-6 items-center gap-3">
          <span className="h-px w-32 bg-[#B79B7B]" />
          <span className="h-2 w-2 rounded-full bg-[#B79B7B]" />
        </div>

        {/* Mobile line only */}
        <div className="flex md:hidden mt-6 justify-center">
          <span className="h-px w-24 bg-[#B79B7B]" />
        </div>

        <p className="mt-8 max-w-md mx-auto md:mx-0 text-sm md:text-base leading-7 text-[#5C4A3D]">
          A leadership event celebrating women who inspire change and shape a
          better tomorrow.
        </p>

        <p className="mt-5 max-w-md mx-auto md:mx-0 text-sm md:text-base leading-7 text-[#5C4A3D]">
          Real stories. Bold ideas. Lasting impact.
        </p>

        <p className="mx-auto mt-6 max-w-md text-sm font-medium leading-7 text-[#3D2B1F] md:mx-0 md:text-base">
  June 24, 2026 · 10:00 AM · BAU Beirut Campus
</p>

        <a
          href="#register"
          className="mt-8 inline-block px-6 py-3 bg-[#3D2B1F] text-[#F5EFE8] rounded-full border border-[#3D2B1F] hover:bg-[#5C4A3D] transition duration-300 shadow-md hover:scale-105 text-sm uppercase tracking-wide"
        >
          Register Now
        </a>
      </div>
    </section>
  );
}
