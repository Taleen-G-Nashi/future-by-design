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
    <article className="grid min-h-[540px] grid-rows-[148px_76px_68px_12px_1fr] items-start rounded-[18px] border border-[#D8C7B5] bg-[#F5EFE8]/80 px-3 py-6 text-center shadow-[0_10px_35px_rgba(61,43,31,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(61,43,31,0.1)] sm:px-5 md:min-h-[560px] md:grid-rows-[198px_76px_84px_22px_1fr] md:py-7">
      <div className="flex h-full items-start justify-center">
        <img
          src={image}
          alt={name}
          className="h-28 w-28 rounded-full border-4 border-[#EFE5DA] object-cover sm:h-36 sm:w-36 md:h-40 md:w-40"
        />
      </div>

      <h3 className="flex items-start justify-center pt-2 font-serif text-xl leading-tight text-[#3D2B1F] sm:text-2xl md:pt-5">
        {name}
      </h3>

      <p className="flex items-start justify-center text-xs font-medium leading-5 text-[#7A6758]">
        {title}
      </p>

      <div className="flex items-start justify-center">
        <span className="h-px w-14 bg-[#B79B7B]" />
      </div>

      <p className="text-sm leading-6 text-[#5C4A3D]">{description}</p>
    </article>
  );
}
