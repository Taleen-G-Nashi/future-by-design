type SpeakerCardProps = {
  theme: string;
  name: string;
  image: string;
  icon: string;
};

export default function SpeakerCard({
  theme,
  name,
  image,
  icon,
}: SpeakerCardProps) {
  return (
    <div className="rounded-[26px] border border-[#D8C7B5] bg-[#F5EFE8]/70 px-2 py-6 text-center shadow-[0_10px_35px_rgba(61,43,31,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(61,43,31,0.1)] sm:px-5 sm:py-8">
      <div className="relative mx-auto mb-8 h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40">
        <img
          src={image}
          alt={name}
          className="h-full w-full rounded-full border-4 border-[#EFE5DA] object-cover grayscale"
        />

        <div className="absolute -bottom-6 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-[#B79B7B] bg-[#F5EFE8] text-2xl text-[#9B7653] shadow-sm sm:h-16 sm:w-16 sm:text-3xl">
          {icon}
        </div>
      </div>

      <h3
        className={`font-serif leading-tight text-[#3D2B1F] break-words ${
          theme.length > 20
            ? "text-[1.35rem] sm:text-3xl"
            : "text-[1.65rem] sm:text-3xl"
          }`}
      >
      {theme}
      </h3>

      <div className="mx-auto my-5 h-px w-14 bg-[#B79B7B]" />

      <p className="text-sm leading-6 text-[#5C4A3D] sm:text-base">
        {name}
      </p>
    </div>
  );
}