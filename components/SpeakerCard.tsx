import Image from "next/image";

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
    <article className="flex h-full min-h-[430px] flex-col items-center rounded-[18px] border border-[#D8C7B5] bg-[#FBF8F2]/90 px-3 py-5 text-center shadow-[0_10px_35px_rgba(11,55,109,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(11,55,109,0.1)] sm:min-h-[500px] sm:px-5 sm:py-6 md:min-h-[560px] md:py-7 lg:min-h-[590px]">
      <Image
        src={image}
        alt={name}
        width={160}
        height={180}
        sizes="(min-width: 1024px) 160px, (min-width: 640px) 144px, 112px"
        className="h-32 w-28 shrink-0 rounded-full border-4 border-[#F1E8DC] object-cover sm:h-40 sm:w-36 md:h-44 md:w-40"
      />

      <div className="flex flex-1 flex-col items-center">
        <h3 className="mt-4 flex items-center justify-center font-serif text-xl leading-tight text-[#0B376D] sm:min-h-[58px] sm:text-2xl md:mt-5 md:min-h-[66px]">
          {name}
        </h3>

        <p className="mt-2 flex items-start justify-center whitespace-pre-line text-xs font-medium leading-5 text-[#5E6470] sm:min-h-[60px] md:min-h-[66px]">
          {title}
        </p>

        <div className="my-3 flex items-center justify-center md:my-4">
          <span className="h-px w-14 bg-[#B8860B]" />
        </div>

        <p className="text-sm leading-6 text-[#2F4057]">{description}</p>
      </div>
    </article>
  );
}
