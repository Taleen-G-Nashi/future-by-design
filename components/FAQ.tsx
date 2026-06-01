"use client";

import { useState } from "react";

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
      "Yes. After submitting the registration form, you will receive a confirmation email. Event tickets will be sent closer to the event date. Please make sure to use a valid email address.",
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
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-[#D8C7B5] px-6 py-12 md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-[#9B7653]">
            FAQ
          </p>

          <h2 className="font-serif text-5xl text-[#3D2B1F] md:text-6xl">
            Before You Register
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={faq.question}
                className="rounded-[24px] border border-[#D8C7B5] bg-[#F7F1EA]/70 px-6 shadow-[0_10px_35px_rgba(61,43,31,0.04)]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left md:gap-6 md:py-6"
                >
                  <span className="font-serif text-xl text-[#3D2B1F] md:text-2xl">
                    {faq.question}
                  </span>

                  <span className="text-2xl text-[#9B7653]">
                    {isOpen ? "-" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <p className="pb-4 text-sm leading-6 text-[#5C4A3D] md:pb-6 md:text-base md:leading-7">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
