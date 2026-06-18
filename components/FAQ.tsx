const faqs = [
  {
    question: "Who can attend the event?",
    answer:
      "The event is open to BAU students from all faculties and years, as well as alumni, invited guests, and university representatives.",
  },
  {
    question: "Is registration required?",
    answer:
      "Yes. Registration is required to help us manage seating, check-in, and event logistics. Please bring your ticket and university ID with you on the event day.",
  },
  {
    question: "Will I receive a confirmation after registering?",
    answer:
      "Yes. After submitting the registration form, you will receive a confirmation email. If you do not see it, please check your junk or spam folder. Event tickets will be sent closer to the event date. If you do not see your ticket when it is sent, please check your junk or spam folder. Please make sure to use a valid email address.",
  },
  {
    question: "What happens if I register but can no longer attend?",
    answer:
      "Please let the organizing team know as early as possible so your seat can be made available to someone else.",
  },
  {
    question: "What is the event about?",
    answer:
      "The event brings together accomplished women from different fields to share their leadership journeys, career experiences, challenges, and lessons with students.",
  },
  {
    question: "Will there be a Q&A session?",
    answer:
      "Yes. There will be a short moderated Q&A/panel segment where selected audience questions may be addressed.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="border-t border-[#D8C7B5] px-6 py-12 md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#B8860B]">
            FAQ
          </p>

          <h2 className="font-serif text-5xl text-[#0B376D] md:text-6xl">
            Before You Register
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              name="faq"
              open={index === 0}
              className="group rounded-[24px] border border-[#D8C7B5] bg-[#FBF8F2]/80 px-6 shadow-[0_10px_35px_rgba(11,55,109,0.06)]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-left md:gap-6 md:py-6 [&::-webkit-details-marker]:hidden">
                <span className="font-serif text-xl text-[#0B376D] md:text-2xl">
                  {faq.question}
                </span>

                <span className="text-2xl text-[#B8860B] group-open:hidden">
                  +
                </span>
                <span className="hidden text-2xl text-[#B8860B] group-open:inline">
                  -
                </span>
              </summary>

              <p className="pb-4 text-sm leading-6 text-[#2F4057] md:pb-6 md:text-base md:leading-7">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
