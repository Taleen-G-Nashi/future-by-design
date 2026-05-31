"use client";

import { useState } from "react";

const faqs = [
  {
    question: "Who can attend the event?",
    answer:
      "The event is open to all Beirut Arab University students across all majors and academic years.",
  },
  {
    question: "Is registration required?",
    answer:
      "Yes. Students are required to register in advance to reserve their spot and receive their QR attendance pass.",
  },
  {
    question: "Will attendance be recorded?",
    answer:
      "Yes. Attendance will be verified through the personal QR code provided after registration.",
  },
  {
    question: "What should I bring with me?",
    answer:
      "Please bring your university ID and your QR code confirmation on the day of the event.",
  },
  {
    question: "Will there be a Q&A session?",
    answer:
      "Yes. Students will have the opportunity to ask questions and engage directly with the guest speakers.",
  },
  {
    question: "Where will the event take place?",
    answer:
      "The event will be hosted at Beirut Arab University — Debbieh Campus, Omar Houri Hall.",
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

          <h2 className="font-serif text-5xl md:text-6xl text-[#3D2B1F]">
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
                    {isOpen ? "−" : "+"}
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