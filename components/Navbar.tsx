"use client";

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
    <nav className="fixed left-0 top-0 z-[9999] w-full border-b border-[#D8C7B5]/40 bg-[#EAE0D5]/85 shadow-[0_10px_40px_rgba(61,43,31,0.04)] backdrop-blur-md">
      <div className="relative mx-auto flex h-[82px] max-h-[82px] w-full items-center justify-between px-6 md:px-10">
        <a
          href="#home"
          className="flex w-[190px] flex-col items-start leading-none sm:w-[215px]"
        >
      
          <img
            src="/images/bau-logo.jpg"
            alt="Beirut Arab University logo"
            style={{
              width: "175px",
              maxWidth: "175px",
              height: "auto",
              display: "block",
              marginTop: "0",
              filter: "contrast(1.2) saturate(0.75) brightness(0.82)",
            }}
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
                    ? "whitespace-nowrap rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-4 py-2 text-[#F5EFE8] shadow-md transition duration-300 hover:scale-105 hover:bg-[#5C4A3D] md:px-6 md:py-3"
                    : `whitespace-nowrap pb-1 transition ${
                        activeSection === item.href
                          ? "border-b border-[#9B7653] text-[#9B7653]"
                          : "text-[#3D2B1F] hover:text-[#9B7653]"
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
          <span className="block h-[2px] w-7 bg-[#3D2B1F]" />
          <span className="block h-[2px] w-7 bg-[#3D2B1F]" />
          <span className="block h-[2px] w-7 bg-[#3D2B1F]" />
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="absolute left-0 top-full z-[9999] w-full border-b border-[#D8C7B5]/40 bg-[#EAE0D5]/98 px-6 py-6 shadow-lg backdrop-blur-md sm:hidden">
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
                      ? "w-fit rounded-full border border-[#3D2B1F] bg-[#3D2B1F] px-6 py-3 text-[#F5EFE8] shadow-md"
                      : activeSection === item.href
                      ? "w-fit border-b border-[#9B7653] text-[#9B7653]"
                      : "w-fit text-[#3D2B1F]"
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
