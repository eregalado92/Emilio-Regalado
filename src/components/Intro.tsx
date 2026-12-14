"use client";

import { useEffect, useRef, useState } from "react";

const DUR = 4200;
const LOGS: { text: string; ok?: boolean; at: number }[] = [
  { text: "> booting services", at: 0 },
  { text: "postgres ......... ", ok: true, at: 700 },
  { text: "redis ............ ", ok: true, at: 1300 },
  { text: "auth / jwt ....... ", ok: true, at: 1900 },
  { text: "rate limiter ..... ", ok: true, at: 2500 },
  { text: "> ready", at: 3100 },
];

type Cube = { x: number; y: number; z: number; s: number; l: number };

export default function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const finishRef = useRef<() => void>(() => {});
  const [logCount, setLogCount] = useState(0);
  const [titleOn, setTitleOn] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "play") return;

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let raf = 0;
    let start = 0;
    let done = false;
    let W = 0;
    let H = 0;

    const size = () => {
      const d = Math.min(window.devicePixelRatio, 2);
      W = canvas.width = window.innerWidth * d;
      H = canvas.height = window.innerHeight * d;
    };
    const rnd = () => Math.random() - 0.5;
    const cubes: Cube[] = Array.from({ length: 700 }, () => ({
      x: rnd() * 2.4,
      y: rnd() * 2.4,
      z: Math.random() * 4 + 0.2,
      s: Math.random() * 0.05 + 0.02,
      l: Math.random() * 40 + 30,
    }));

    const frame = (now: number) => {
      if (!start) start = now;
      const t = (now - start) / DUR;
      const tc = Math.min(t, 1);
      const cx = W / 2;
      const cy = H / 2;
      const f = Math.min(W, H) * 0.55;
      const speed = 0.004 + tc * tc * tc * 0.11;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(4,6,14,${0.35 - tc * 0.25})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      const shift = 4 + t * 26;
      for (const c of cubes) {
        c.z -= speed;
        if (c.z < 0.05) {
          c.z = 4.2;
          c.x = rnd() * 2.4;
          c.y = rnd() * 2.4;
        }
        const px = cx + (c.x / c.z) * f;
        const py = cy + (c.y / c.z) * f;
        const sz = (c.s / c.z) * f;
        if (px < -sz || px > W + sz || py < -sz || py > H + sz) continue;
        const a = Math.min(1, (4.2 - c.z) / 3) * 0.55;
        const ox = ((px - cx) / W) * shift;
        const oy = ((py - cy) / H) * shift;
        ctx.fillStyle = `rgba(${c.l + 40},0,0,${a})`;
        ctx.fillRect(px - sz / 2 + ox, py - sz / 2 + oy, sz, sz);
        ctx.fillStyle = `rgba(0,${c.l + 60},${c.l + 40},${a})`;
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
        ctx.fillStyle = `rgba(0,${c.l},${c.l + 150},${a})`;
        ctx.fillRect(px - sz / 2 - ox, py - sz / 2 - oy, sz, sz);
      }

      const g = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        f * (0.35 + t * 0.5),
      );
      g.addColorStop(0, `rgba(255,255,255,${0.5 + t * 0.4})`);
      g.addColorStop(0.25, "rgba(170,200,255,.25)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const fl = ctx.createLinearGradient(0, cy, W, cy);
      fl.addColorStop(0, "rgba(120,160,255,0)");
      fl.addColorStop(0.5, `rgba(255,255,255,${0.35 + t * 0.5})`);
      fl.addColorStop(1, "rgba(120,160,255,0)");
      ctx.fillStyle = fl;
      const dpr = window.devicePixelRatio;
      ctx.fillRect(0, cy - 1.5 * dpr, W, 3 * dpr);

      if (flashRef.current)
        flashRef.current.style.opacity = String(
          t > 0.82 ? Math.min(1, (t - 0.82) / 0.12) : 0,
        );
      if (!done) raf = requestAnimationFrame(frame);
    };

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      setGone(true);
      try {
        sessionStorage.setItem("introSeen", "1");
      } catch {}
      setTimeout(() => {
        html.dataset.intro = "done";
        window.dispatchEvent(new Event("introdone"));
      }, 900);
    };
    finishRef.current = finish;

    size();
    ctx.fillStyle = "#04060e";
    ctx.fillRect(0, 0, W, H);
    raf = requestAnimationFrame(frame);
    LOGS.forEach((l, i) =>
      timers.push(setTimeout(() => setLogCount(i + 1), l.at)),
    );
    timers.push(setTimeout(() => setTitleOn(true), DUR * 0.86));
    timers.push(setTimeout(finish, DUR + 1500));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("resize", size);
    window.addEventListener("keydown", onKey);
    return () => {
      done = true;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      id="intro"
      className={gone ? "gone" : ""}
      aria-label="Intro animation"
    >
      <canvas ref={canvasRef} className="warp" aria-hidden="true" />
      <div ref={flashRef} className="flash" />
      <div className={titleOn ? "ttl on" : "ttl"}>
        <p className="ttl-name">Emilio Regalado</p>
        <p className="ttl-sub">full stack developer · backend focus</p>
      </div>
      {!titleOn && logCount > 0 && (
        <div className="boot" aria-hidden="true">
          {LOGS.slice(0, logCount).map((l) => (
            <div key={l.text}>
              {l.text}
              {l.ok && <span className="ok">ok</span>}
            </div>
          ))}
        </div>
      )}
      <button className="skip" onClick={() => finishRef.current()}>
        Skip intro
      </button>
    </div>
  );
}
