"use client";

import { useEffect, useRef } from "react";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { href: "/work", label: "Work", hideOnPhone: false },
  { href: "/how-i-build", label: "How I build", hideOnPhone: true },
  { href: "/experience", label: "Experience", hideOnPhone: true },
  { href: "/contact", label: "Contact", hideOnPhone: false },
];

const SECTIONS: Record<string, string> = {
  "/": "hero",
  "/work": "work",
  "/how-i-build": "flow",
  "/experience": "exp",
  "/contact": "contact",
};

function jumpTo(path: string) {
  const id = SECTIONS[path];
  if (id === "hero") window.scrollTo(0, 0);
  else document.getElementById(id)?.scrollIntoView();
}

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

    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      )
        return;
      const a = (e.target as Element).closest("a");
      const path = a?.getAttribute("href");
      if (!path || !(path in SECTIONS)) return;
      e.preventDefault();
      if (location.pathname !== path) history.pushState(null, "", path);
      jumpTo(path);
    };
    const onPop = () => jumpTo(location.pathname);
    history.scrollRestoration = "manual";
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    if (location.pathname !== "/" && location.pathname in SECTIONS) {
      requestAnimationFrame(() => jumpTo(location.pathname));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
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
          {/* Plain <a> on purpose: the click handler above jumps to the top. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="brand" href="/">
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
