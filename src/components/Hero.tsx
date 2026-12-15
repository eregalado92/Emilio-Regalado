"use client";

import { useEffect, useRef, useState } from "react";
import ServiceMap from "./ServiceMap";
import HeroConsole from "./HeroConsole";

const WORDS = ["fast.", "secure.", "reliable.", "boring."];

const STATS = [
  { n: 180, suffix: "+", label: "API routes shipped" },
  { n: 9, suffix: "", label: "user roles secured" },
  { n: 4, suffix: " yrs", label: "U.S. Army signal" },
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [counts, setCounts] = useState(STATS.map(() => 0));

  const word = step % WORDS.length;
  const prev = step > 0 ? (step - 1) % WORDS.length : -1;

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    let t: ReturnType<typeof setTimeout> | undefined;
    const begin = () => {
      t = setTimeout(() => setReady(true), 100);
      const t0 = performance.now();
      const duration = reduce ? 0 : 1400;
      const tick = (now: number) => {
        const k = duration ? Math.min(1, (now - t0) / duration) : 1;
        const ease = 1 - Math.pow(1 - k, 3);
        setCounts(STATS.map((s) => Math.round(s.n * ease)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const introPlaying = document.documentElement.dataset.intro === "play";
    if (introPlaying)
      window.addEventListener("introdone", begin, { once: true });
    else begin();

    const id = reduce
      ? undefined
      : setInterval(() => setStep((n) => n + 1), 2400);

    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener("introdone", begin);
      if (id) clearInterval(id);
    };
  }, []);

  function onMove(e: React.PointerEvent<HTMLElement>) {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", ((e.clientX - r.left) / r.width) * 100 + "%");
    el.style.setProperty("--sy", ((e.clientY - r.top) / r.height) * 100 + "%");
    // tilt the console a little toward the cursor
    el.style.setProperty(
      "--tx",
      ((e.clientX - r.left) / r.width - 0.5).toFixed(3),
    );
    el.style.setProperty(
      "--ty",
      ((e.clientY - r.top) / r.height - 0.5).toFixed(3),
    );
  }

  return (
    <header
      ref={heroRef}
      id="hero"
      className={ready ? "hero ready" : "hero"}
      onPointerMove={onMove}
    >
      <ServiceMap />
      <div className="hero-wrap">
        <div className="hero-copy">
          <div className="hstatus">
            <span className="tag">Full Stack Developer · Backend focus</span>
            <span className="op">
              <i />
              Open to roles
            </span>
          </div>

          <h1
            className="hx"
            aria-label="I build APIs that stay fast, secure, reliable and boring in production."
          >
            <span className="ln">
              <span>I build APIs</span>
            </span>
            <span className="ln">
              <span>
                <span className="soft">that stay</span>{" "}
                <span className="rot" aria-hidden="true">
                  {WORDS.map((w, i) => (
                    <b
                      key={w}
                      className={i === word ? "on" : i === prev ? "off" : ""}
                    >
                      {w}
                    </b>
                  ))}
                </span>
              </span>
            </span>
          </h1>

          <p className="lead">
            Hi, I&apos;m Emilio Regalado. I build secure APIs, authentication
            and data models with Node.js, TypeScript and PostgreSQL, plus the UI
            that sits on top. U.S. Army veteran with a B.S. in Computer Science.
          </p>

          <div className="btns">
            <a className="btn" href="/contact">
              Get in touch
            </a>
            <a className="btn alt" href="/Emilio_Regalado_Resume.pdf" download>
              Download résumé
            </a>
            <a
              className="btn alt"
              href="https://github.com/eregalado92"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              className="btn alt"
              href="https://www.linkedin.com/in/emilio-regalado"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </div>

          <div className="hstats">
            {STATS.map((s, i) => (
              <div key={s.label}>
                <b>
                  {counts[i]}
                  {s.suffix}
                </b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <HeroConsole />
      </div>
    </header>
  );
}
