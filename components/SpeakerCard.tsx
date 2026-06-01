type SpeakerCardProps = {
  name: string;
  image: string;
  title: string;
  description: string;
};

export default function SpeakerCard({
  name,
  image,
  title,
  description,
}: SpeakerCardProps) {
  return (
    <article className="flex min-h-[520px] flex-col items-center rounded-[18px] border border-[#D8C7B5] bg-[#F5EFE8]/80 px-5 py-7 text-center shadow-[0_10px_35px_rgba(61,43,31,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(61,43,31,0.1)]">
      <div className="mb-7 h-28 w-28 sm:h-36 sm:w-36 md:h-40 md:w-40">
        <img
          src={image}
          alt={name}
          className="h-full w-full rounded-full border-4 border-[#EFE5DA] object-cover"
        />
      </div>

      <h3 className="font-serif text-2xl leading-tight text-[#3D2B1F]">
        {name}
      </h3>

      <p className="mt-2 min-h-[54px] text-xs font-medium leading-5 text-[#7A6758]">
        {title}
      </p>

      <div className="my-5 flex items-center justify-center">
        <span className="h-2 w-2 rotate-45 bg-[#B79B7B]" />
      </div>

      <p className="text-sm leading-6 text-[#5C4A3D]">{description}</p>
    </article>
  );
}
