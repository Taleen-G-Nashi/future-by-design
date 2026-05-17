"use client";

import { useEffect, useState } from "react";

const navItems = [
  { label: "Home", href: "home" },
  { label: "Speakers", href: "speakers" },
  { label: "Student Guide", href: "student-guide" },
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
    <nav className="fixed top-0 left-0 z-[9999] w-full bg-[#EAE0D5]/85 backdrop-blur-md border-b border-[#D8C7B5]/40 shadow-[0_10px_40px_rgba(61,43,31,0.04)]">
      <div className="relative flex items-center justify-between px-6 md:px-10 py-5">
        <a href="#home" className="text-xl sm:text-2xl md:text-3xl font-serif">
          Future By Design
        </a>

        {/* Desktop Menu */}
        <div className="hidden sm:flex items-center gap-4 md:gap-8 text-xs md:text-sm uppercase tracking-wide">
          {navItems.map((item) => {
            const isRegister = item.label === "Register";

            return (
              <a
                key={item.href}
                href={`#${item.href}`}
                className={
                  isRegister
                    ? "px-4 md:px-6 py-2 md:py-3 bg-[#3D2B1F] text-[#F5EFE8] rounded-full border border-[#3D2B1F] hover:bg-[#5C4A3D] transition duration-300 shadow-md hover:scale-105 whitespace-nowrap"
                    : `pb-1 whitespace-nowrap transition ${
                        activeSection === item.href
                          ? "text-[#9B7653] border-b border-[#9B7653]"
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
          className="relative z-[10000] sm:hidden flex flex-col gap-1.5 p-2"
          aria-label="Toggle menu"
        >
          <span className="block h-[2px] w-7 bg-[#3D2B1F]" />
          <span className="block h-[2px] w-7 bg-[#3D2B1F]" />
          <span className="block h-[2px] w-7 bg-[#3D2B1F]" />
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="sm:hidden absolute top-full left-0 z-[9999] w-full bg-[#EAE0D5]/98 backdrop-blur-md border-b border-[#D8C7B5]/40 px-6 py-6 shadow-lg">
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
                      ? "w-fit px-6 py-3 bg-[#3D2B1F] text-[#F5EFE8] rounded-full border border-[#3D2B1F] shadow-md"
                      : activeSection === item.href
                      ? "w-fit text-[#9B7653] border-b border-[#9B7653]"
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