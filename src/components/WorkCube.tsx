"use client";

import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/content/projects";

const N = projects.length;
const VH_OPEN = 150;
const VH_CARD = 230;
const pad = (n: number) => String(n).padStart(2, "0");

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function makeCircuit() {
  const G = 24;
  const u = 100 / G;
  let d = "";
  for (let k = 0; k < 22; k++) {
    let x = 1 + Math.floor(rnd() * (G - 2));
    let y = 1 + Math.floor(rnd() * (G - 2));
    let dir = Math.floor(rnd() * 4);
    d += `M${x * u} ${y * u}`;
    for (let j = 0; j < 5; j++) {
      const len = 2 + Math.floor(rnd() * 6);
      x = Math.max(1, Math.min(G - 1, x + [1, 0, -1, 0][dir] * len));
      y = Math.max(1, Math.min(G - 1, y + [0, 1, 0, -1][dir] * len));
      d += ` L${x * u} ${y * u}`;
      dir = (dir + (rnd() < 0.5 ? 1 : 3)) % 4;
    }
  }
  const chips = [0, 1, 2].map(() => {
    const w = 12 + rnd() * 18;
    return { x: 8 + rnd() * (84 - w), y: 8 + rnd() * (84 - w), w };
  });
  return { d, chips };
}
const ORIENT = [
  "",
  "rotateY(180deg)",
  "rotateY(90deg)",
  "rotateY(-90deg)",
  "rotateX(90deg)",
  "rotateX(-90deg)",
];
const FACES = ORIENT.map(() => makeCircuit());
const BACKS = projects.map(() => makeCircuit());

function Circuit({
  c,
  slice,
}: {
  c: ReturnType<typeof makeCircuit>;
  slice?: boolean;
}) {
  const rects = c.chips.map((r, i) => (
    <rect key={i} x={r.x} y={r.y} width={r.w} height={r.w} rx={1.5} />
  ));
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      strokeWidth={0.9}
      strokeLinecap="square"
      preserveAspectRatio={slice ? "xMidYMid slice" : undefined}
    >
      <rect x={4} y={4} width={92} height={92} className="dim" />
      <path d={c.d} className="dim" />
      <path d={c.d} className="lit" />
      <g className="lit">{rects}</g>
      <g className="dim">{rects}</g>
    </svg>
  );
}

function Shot({ p }: { p: Project }) {
  const [missing, setMissing] = useState(false);
  const check = (img: HTMLImageElement | null) => {
    if (img && img.complete && img.naturalWidth === 0) setMissing(true);
  };
  if (missing)
    return (
      <div className="shot-ph">
        <b>{p.title}</b>
        <span>
          {p.status === "In progress"
            ? "In progress · screenshot coming soon"
            : "Screenshot coming soon"}
        </span>
      </div>
    );
  return (
    <img
      ref={check}
      src={p.image}
      alt={`${p.title} screenshot`}
      onError={() => setMissing(true)}
    />
  );
}

export default function WorkCube() {
  const secRef = useRef<HTMLElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const ebRef = useRef<HTMLDivElement>(null);
  const hRef = useRef<HTMLHeadingElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const faceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tethRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const txtRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const dlgRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Project | null>(null);

  useEffect(() => {
    const sec = secRef.current!;
    const cube = cubeRef.current!;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;

    const OPEN = VH_OPEN / (VH_OPEN + N * VH_CARD);
    sec.style.height = 100 + VH_OPEN + N * VH_CARD + "vh";

    const tiles = tileRefs.current as HTMLDivElement[];
    const cl = (v: number) => Math.max(0, Math.min(1, v));
    const ease = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const seg = (p: number, a: number, b: number) =>
      ease(cl((p - a) / (b - a)));

    let home: { dx: number; dy: number; k: number; H: number; W: number }[] =
      [];
    const measure = () => {
      tiles.forEach((t) => {
        t.style.transform = "none";
        t.style.width = "";
      });
      const c = (cube.parentNode as HTMLElement).getBoundingClientRect();
      const cx = c.left + c.width / 2;
      const cy = c.top + c.height / 2;
      home = tiles.map((t) => {
        const r = t.getBoundingClientRect();
        const W = (t.parentNode as HTMLElement).getBoundingClientRect().width;
        return {
          dx: cx - (r.left + r.width / 2),
          dy: cy - (r.top + r.height / 2),
          k: c.width / r.width,
          H: r.height,
          W,
        };
      });
    };
    measure();
    window.addEventListener("resize", measure);

    let visible = false;
    let sp = -1;
    let cap = "";
    let raf = 0;
    const setCap = (e: string, h: string) => {
      if (cap === e + h) return;
      cap = e + h;
      ebRef.current!.textContent = e;
      hRef.current!.textContent = h;
    };

    const frame = (now: number) => {
      const r = sec.getBoundingClientRect();
      const raw = cl(-r.top / (r.height - window.innerHeight));
      sp = sp < 0 || Math.abs(raw - sp) > 0.25 ? raw : sp + (raw - sp) * 0.09;
      const p = sp;
      const half = cube.offsetWidth / 2;
      const ign = seg(p, 0, OPEN * 0.45);
      const split = seg(p, OPEN * 0.5, OPEN);
      const drift = (now / 1000) * 8;
      const slot = (1 - OPEN) / N;
      const cur = Math.min(N - 1, Math.max(0, Math.floor((p - OPEN) / slot)));

      cube.style.setProperty("--ign", String(ign));
      cube.style.transform = `scale(${1 - 0.25 * split}) rotateX(${-22 + p * 40}deg) rotateY(${35 + p * 300 + drift}deg)`;
      faceRefs.current.forEach((f, i) => {
        f!.style.transform = `${ORIENT[i]} translateZ(${half * (1 + split * 1.5)}px)`;
        f!.style.opacity = String(
          1 - split * 0.55 - seg(p, OPEN, OPEN + 0.04) * 0.3,
        );
      });
      glowRef.current!.style.opacity = String(
        split * 0.8 * (1 - 0.65 * seg(p, OPEN, OPEN + 0.05)),
      );
      tethRefs.current.forEach(
        (t, i) =>
          (t!.style.opacity = String(
            ign * (1 - split) * (0.35 + 0.15 * (i % 3)),
          )),
      );

      cardRefs.current.forEach((c, i) => {
        const q = (p - OPEN - i * slot) / slot;
        const last = i === N - 1;
        const h = home[i] || { dx: 0, dy: 0, k: 0.6, H: 300, W: 480 };
        const keep = (x: number) => (last ? 1 : x);
        const fly = seg(q, 0, 0.18) * keep(1 - seg(q, 0.9, 1));
        const flip = seg(q, 0.1, 0.24) * keep(1 - seg(q, 0.87, 0.94));
        const wide = seg(q, 0.22, 0.33) * keep(1 - seg(q, 0.83, 0.9));
        const txt = seg(q, 0.3, 0.4) * keep(1 - seg(q, 0.8, 0.85));
        const shown = q > 0 && (last || q < 1);
        const tile = tiles[i];
        tile.style.opacity = String(shown ? Math.min(1, fly * 3) : 0);
        tile.style.width = h.H + (h.W - h.H) * wide + "px";
        tile.style.transform = `translate(${h.dx * (1 - fly)}px,${h.dy * (1 - fly)}px) scale(${h.k + (1 - h.k) * fly}) rotateX(${(1 - fly) * -20}deg) rotateY(${flip * 180}deg)`;
        const t = txtRefs.current[i]!;
        t.style.opacity = String(txt);
        t.style.transform = `translateY(${(1 - txt) * 18}px)`;
        c!.style.pointerEvents = txt > 0.95 ? "auto" : "none";
        c!.setAttribute("aria-hidden", String(txt < 0.5));
      });

      capRef.current!.classList.toggle("compact", p >= OPEN);
      barRefs.current.forEach((b, i) =>
        b!.classList.toggle("on", p >= OPEN && i === cur),
      );
      if (p < OPEN * 0.5)
        setCap("selected work", "Every project starts as one hard problem.");
      else if (p < OPEN)
        setCap("selected work", "Here is what came out of it.");
      else
        setCap(`selected work · ${pad(cur + 1)} / ${pad(N)}`, "Selected work");
      hintRef.current!.style.opacity = String(1 - ign);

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
      window.removeEventListener("resize", measure);
      sec.style.height = "";
    };
  }, []);

  useEffect(() => {
    if (open) dlgRef.current?.showModal();
  }, [open]);

  function tilt(e: React.PointerEvent<HTMLDivElement>) {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const w = e.currentTarget;
    const r = w.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    w.style.transform = `rotateX(${(0.5 - y) * 16}deg) rotateY(${(x - 0.5) * 20}deg) translateZ(50px)`;
    w.style.setProperty("--gx", (1 - x) * 100 + "%");
    w.style.setProperty("--gy", y * 100 + "%");
  }

  return (
    <section id="work" ref={secRef} aria-label="Selected work">
      <div className="stage">
        <div className="ccap" ref={capRef}>
          <div className="eyebrow" ref={ebRef}>
            selected work
          </div>
          <h2 ref={hRef}>Every project starts as one hard problem.</h2>
        </div>

        {[180, 150, -150, 20, -25].map((deg, i) => (
          <div
            key={i}
            className="teth"
            style={{ rotate: `${deg}deg` }}
            ref={(el) => {
              tethRefs.current[i] = el;
            }}
          />
        ))}

        <div className="cscene" aria-hidden="true">
          <div className="cglow" ref={glowRef} />
          <div className="cube" ref={cubeRef}>
            {FACES.map((c, i) => (
              <div
                key={i}
                className="face"
                ref={(el) => {
                  faceRefs.current[i] = el;
                }}
              >
                <Circuit c={c} />
              </div>
            ))}
          </div>
        </div>

        {projects.map((p, i) => (
          <article
            key={p.slug}
            className="pcard"
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
          >
            <div
              className="tilewrap"
              onPointerMove={tilt}
              onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
            >
              <div
                className="tile"
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
              >
                <div className="side back">
                  <Circuit c={BACKS[i]} slice />
                </div>
                <div className="side front">
                  <Shot p={p} />
                  <div className="glare" />
                </div>
              </div>
            </div>
            <div
              className="ptxt"
              ref={(el) => {
                txtRefs.current[i] = el;
              }}
            >
              <h3>{p.title}</h3>
              <div className="sub">{p.subtitle}</div>
              <button className="open" type="button" onClick={() => setOpen(p)}>
                Case study →
              </button>
              <p>{p.description}</p>
              <div className="chips">
                {p.tech.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </article>
        ))}

        <div className="relay" aria-hidden="true">
          {projects.map((p, i) => (
            <i
              key={p.slug}
              ref={(el) => {
                barRefs.current[i] = el;
              }}
            />
          ))}
        </div>
        <div className="chint" ref={hintRef}>
          scroll to open ↓
        </div>
      </div>

      <dialog
        ref={dlgRef}
        className="case"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dlgRef.current?.close();
        }}
      >
        {open && (
          <div className="dlg">
            <button
              className="x"
              type="button"
              aria-label="Close"
              onClick={() => dlgRef.current?.close()}
            >
              ×
            </button>
            <span className="tag">
              Case study{open.status ? ` · ${open.status}` : ""}
            </span>
            <h3>{open.title}</h3>
            <div className="dshot">
              <Shot p={open} />
            </div>
            <div className="chips">
              {open.tech.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <h4>Problem</h4>
            <p>{open.caseStudy.problem}</p>
            <h4>What I built</h4>
            <p>{open.caseStudy.solution}</p>
            <h4>Result</h4>
            <p>{open.caseStudy.result}</p>
            {open.live && (
              <a
                className="btn"
                href={open.live}
                target="_blank"
                rel="noopener noreferrer"
                style={{ marginTop: 22 }}
              >
                Visit live site ↗
              </a>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
