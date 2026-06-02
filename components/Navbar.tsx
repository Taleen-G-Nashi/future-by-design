"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const navItems = [
  { label: "Home", href: "home" },
  { label: "Speakers", href: "speakers" },
  { label: "Student Guide", href: "student-guide" },
  {label: "FAQ", href: "faq"},
  { label: "Register", href: "register" },
];

export default function Navbar() {
  const [activeSection, setActiveSection] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      navItems.forEach((item) => {
        const section = document.getElementById(item.href);
        if (!section) return;

        const rect = section.getBoundingClientRect();

        if (rect.top <= 140 && rect.bottom >= 140) {
          setActiveSection(section.id);
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="fixed left-0 top-0 z-[9999] w-full border-b border-[#D8C7B5]/50 bg-[#F8F5EF]/90 shadow-[0_10px_40px_rgba(11,55,109,0.08)] backdrop-blur-md">
      <div className="relative mx-auto flex h-[82px] max-h-[82px] w-full items-center justify-between px-6 md:px-10">
        <a
          href="#home"
          className="flex w-[190px] flex-col items-start leading-none sm:w-[215px]"
        >
      
          <Image
            src="/images/bau-logo.jpg"
            alt="Beirut Arab University logo"
            width={175}
            height={58}
            className="block h-auto w-[175px] max-w-[175px] contrast-125 saturate-75 brightness-75"
          />
        </a>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-4 text-xs uppercase tracking-wide sm:flex md:gap-8 md:text-sm">
          {navItems.map((item) => {
            const isRegister = item.label === "Register";

            return (
              <a
                key={item.href}
                href={`#${item.href}`}
                className={
                  isRegister
                    ? "whitespace-nowrap rounded-full border border-[#B8860B] bg-[#B8860B] px-4 py-2 text-[#FFF9F0] shadow-md transition duration-300 hover:scale-105 hover:bg-[#9A6B08] md:px-6 md:py-3"
                    : `whitespace-nowrap pb-1 transition ${
                        activeSection === item.href
                          ? "border-b border-[#B8860B] text-[#B8860B]"
                          : "text-[#0B376D] hover:text-[#B8860B]"
                      }`
                }
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="relative z-[10000] ml-auto flex flex-col gap-1.5 p-2 sm:hidden"
          aria-label="Toggle menu"
        >
          <span className="block h-[2px] w-7 bg-[#0B376D]" />
          <span className="block h-[2px] w-7 bg-[#0B376D]" />
          <span className="block h-[2px] w-7 bg-[#0B376D]" />
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="absolute left-0 top-full z-[9999] w-full border-b border-[#D8C7B5]/50 bg-[#F8F5EF]/98 px-6 py-6 shadow-lg backdrop-blur-md sm:hidden">
          <div className="flex flex-col gap-5 text-sm uppercase tracking-wide">
            {navItems.map((item) => {
              const isRegister = item.label === "Register";

              return (
                <a
                  key={item.href}
                  href={`#${item.href}`}
                  onClick={() => setMenuOpen(false)}
                  className={
                    isRegister
                      ? "w-fit rounded-full border border-[#B8860B] bg-[#B8860B] px-6 py-3 text-[#FFF9F0] shadow-md"
                      : activeSection === item.href
                      ? "w-fit border-b border-[#B8860B] text-[#B8860B]"
                      : "w-fit text-[#0B376D]"
                  }
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
