"use client";

import { useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { href: "#work", label: "Work", hideOnPhone: false },
  { href: "#flow", label: "How I build", hideOnPhone: true },
  { href: "#exp", label: "Experience", hideOnPhone: true },
  { href: "#contact", label: "Contact", hideOnPhone: false },
];

const DARK_BANDS = ["#work", ".strip", "#contact"];

export default function Nav() {
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? h.scrollTop / max : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      const nav = navRef.current;
      if (nav) {
        const y = nav.offsetHeight / 2;
        const onDark = DARK_BANDS.some((sel) => {
          const el = document.querySelector(sel);
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return r.top <= y && r.bottom >= y;
        });
        nav.dataset.tone = onDark ? "dark" : "auto";
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={barRef} className="scroll-progress" aria-hidden="true" />
      <nav ref={navRef} className="topnav" aria-label="Main">
        <div className="topnav-wrap">
          <a className="brand" href="#hero">
            Emilio Regalado
          </a>
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={l.hideOnPhone ? "hide-sm" : undefined}
            >
              {l.label}
            </a>
          ))}
          <ThemeToggle />
        </div>
      </nav>
    </>
  );
}
