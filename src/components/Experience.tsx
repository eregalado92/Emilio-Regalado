"use client";

import { useEffect, useRef } from "react";
import { jobs } from "@/content/jobs";

const UNIT = 42;
const pad = (n: number) => String(n).padStart(2, "0");
const headline = (t: string) => t.split(" (")[0];

export default function Experience() {
  const pinRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const stopRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dlRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const a = dlRef.current!;
    const svg = a.querySelector<SVGSVGElement>(".dlring")!;
    const fit = () => {
      const w = a.offsetWidth;
      const h = a.offsetHeight;
      svg.setAttribute("width", String(w));
      svg.setAttribute("height", String(h));
      svg.querySelectorAll("rect").forEach((r) => {
        r.setAttribute("width", String(w - 2));
        r.setAttribute("height", String(h - 2));
      });
    };
    const ro = new ResizeObserver(fit);
    ro.observe(a);
    fit();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const sec = pinRef.current!;
    const stops = stopRefs.current as HTMLDivElement[];
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      stops.forEach((s) => s.classList.add("on"));
      return;
    }

    const plan: { el: HTMLElement; s: number; len: number }[] = [];
    let U = 0.6;
    panelRefs.current.forEach((el) => {
      const nb = el!.querySelectorAll("li").length;
      const len = 2 + nb + 1.6;
      plan.push({ el: el!, s: U, len });
      U += len;
    });
    sec.style.height = 100 + U * UNIT + "vh";

    const cl = (v: number) => Math.max(0, Math.min(1, v));
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const seg = (u: number, a: number, b: number) =>
      ease(cl((u - a) / (b - a)));
    let sp = -1;
    let visible = false;
    let raf = 0;

    const frame = () => {
      const r = sec.getBoundingClientRect();
      const raw = cl(-r.top / (r.height - window.innerHeight));
      sp = sp < 0 || Math.abs(raw - sp) > 0.3 ? raw : sp + (raw - sp) * 0.1;
      const u = sp * U;

      plan.forEach(({ el, s, len }, i) => {
        const last = i === plan.length - 1;
        const out = last ? 0 : seg(u, s + len - 1, s + len - 0.15); // flip away toward the top
        el.style.opacity = String(u < s - 0.2 ? 0 : 1 - out);
        el.style.transform = `rotateX(${out * 70}deg) translateY(${-out * 60}px)`;
        el.style.visibility = u < s - 0.2 || out >= 1 ? "hidden" : "visible";

        el.querySelectorAll<HTMLElement>("h3 .w span").forEach((w, k) => {
          const t = seg(u, s + k * 0.12, s + 0.55 + k * 0.12);
          w.style.transform = `translateY(${(1 - t) * 110}%) rotateX(${(1 - t) * -80}deg)`;
        });

        const d = seg(u, s + 1, s + 1.7);
        const when = el.querySelector<HTMLElement>(".when")!;
        when.style.clipPath = `inset(0 ${(1 - d) * 100}% 0 0)`;
        when.style.opacity = d > 0 ? "1" : "0";

        el.querySelectorAll<HTMLElement>("li").forEach((li, k) => {
          const t = seg(u, s + 2 + k, s + 2.7 + k);
          li.style.opacity = String(t);
          li.style.transform = `translateX(${(1 - t) * -30}px)`;
          li.style.filter = `blur(${(1 - t) * 6}px)`;
        });

        const active = u >= s - 0.2 && (last || u < s + len - 0.5);
        stops[i].classList.toggle("on", active);
        stops[i].classList.toggle("done", u >= s + len - 0.5 && !last);
      });

      const f = cl(u / (U - 0.8));
      const railR = railRef.current!.getBoundingClientRect();
      const fill = fillRef.current!;
      if (window.innerWidth <= 800) {
        fill.style.width = f * railR.width + "px";
        fill.style.height = "";
      } else {
        fill.style.height = f * (railR.height - 16) + "px";
        fill.style.width = "";
      }

      if (visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver((es) => {
      const v = es[0].isIntersecting;
      if (v && !visible) {
        visible = true;
        raf = requestAnimationFrame(frame);
      }
      visible = v;
    });
    io.observe(sec);

    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      sec.style.height = "";
    };
  }, []);

  return (
    <section id="exp" aria-label="Experience">
      <div className="xpin" ref={pinRef}>
        <div className="xstage">
          <div className="xwrap">
            <div className="xhead">
              <div className="eyebrow">experience</div>
              <h2>Where I&apos;ve built things</h2>
            </div>
            <div className="xbody">
              <div className="xrail" ref={railRef}>
                <i className="fill" ref={fillRef} />
                {jobs.map((j, i) => (
                  <div
                    key={j.company}
                    className="xstop"
                    ref={(el) => {
                      stopRefs.current[i] = el;
                    }}
                  >
                    <b>{j.short ?? j.company}</b>
                    <small>{j.dates}</small>
                  </div>
                ))}
              </div>
              <div className="xpanels">
                {jobs.map((j, i) => (
                  <article
                    key={j.company}
                    className="xjob"
                    ref={(el) => {
                      panelRefs.current[i] = el;
                    }}
                  >
                    <span className="xcount">
                      {pad(i + 1)} / {pad(jobs.length)}
                    </span>
                    <h3>
                      {headline(j.title)
                        .split(" ")
                        .map((w, k) => (
                          <span className="w" key={k}>
                            <span>{w}</span>
                          </span>
                        ))}
                    </h3>
                    <div>
                      <span className="when">
                        {j.dates} · {j.short ?? j.company}
                      </span>
                    </div>
                    <ul>
                      {j.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="xflow">
        <div className="xwrap">
          <div className="rhead">
            <div>
              <small>full experience</small>
              <h3>The whole résumé, in one place</h3>
            </div>
            <a
              className="dl"
              ref={dlRef}
              href="/Emilio_Regalado_Resume.pdf"
              download
            >
              <svg className="dlring" aria-hidden="true">
                <defs>
                  <linearGradient id="dlgrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#3d6bff" />
                    <stop offset=".5" stopColor="#8a5cff" />
                    <stop offset="1" stopColor="#22c1ee" />
                  </linearGradient>
                </defs>
                <rect className="draw" pathLength={100} x={1} y={1} rx={13} />
                <rect className="spark" pathLength={100} x={1} y={1} rx={13} />
              </svg>
              <span>Download PDF</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />
              </svg>
            </a>
          </div>

          {jobs.map((j) => (
            <div className="rrow" key={j.company}>
              <div className="rmeta">
                <b>{j.company}</b>
                <span>{j.dates}</span>
                <em>{j.location}</em>
              </div>
              <div>
                <h4>{j.title}</h4>
                <ul>
                  {j.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="chips">
                  {j.tech.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
