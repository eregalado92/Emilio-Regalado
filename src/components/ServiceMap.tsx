"use client";

import { useEffect, useRef } from "react";

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: "n" | "svc" | "db";
};
type Point = { x: number; y: number; kind?: Node["kind"] };
type Packet = { a: Point; b: Node; t: number; sp: number };

export default function ServiceMap() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const hero = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !hero || !ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let W = 0,
      H = 0,
      dpr = 1;
    let nodes: Node[] = [];
    let packets: Packet[] = [];
    let mx: number | null = null,
      my: number | null = null;
    let last = 0,
      spawn = 0,
      on = true,
      raf = 0;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio, 2);
      const r = cv.getBoundingClientRect();
      W = cv.width = r.width * dpr;
      H = cv.height = r.height * dpr;
      const n = Math.min(70, Math.round((r.width * r.height) / 16000));
      nodes = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.12 * dpr,
        vy: (Math.random() - 0.5) * 0.12 * dpr,
        kind: i % 9 === 0 ? "db" : i % 5 === 0 ? "svc" : "n",
      }));
    };

    const D = () => 150 * dpr;
    const near = (a: Point) =>
      nodes.filter((b) => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < D());

    const draw = (dt: number) => {
      const c = getComputedStyle(cv).color;
      ctx.clearRect(0, 0, W, H);

      for (const n of nodes) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }

      ctx.strokeStyle = c;
      ctx.lineWidth = dpr;
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i],
            b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < D()) {
            ctx.globalAlpha = (1 - d / D()) * 0.35;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

      if (mx !== null && my !== null) {
        for (const n of nodes) {
          const d = Math.hypot(n.x - mx, n.y - my);
          if (d < D() * 1.4) {
            ctx.globalAlpha = (1 - d / (D() * 1.4)) * 0.8;
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(mx, my, 5 * dpr, 0, 7);
        ctx.fillStyle = c;
        ctx.fill();
      }

      for (const n of nodes) {
        ctx.globalAlpha = n.kind === "n" ? 0.45 : 0.85;
        ctx.fillStyle = c;
        ctx.strokeStyle = c;
        if (n.kind === "db") {
          ctx.lineWidth = 1.6 * dpr;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 5 * dpr, 0, 7);
          ctx.stroke();
        } else {
          const s = (n.kind === "svc" ? 7 : 3.5) * dpr;
          ctx.fillRect(n.x - s / 2, n.y - s / 2, s, s);
        }
      }

      spawn -= dt;
      if (spawn <= 0 && nodes.length) {
        spawn = 120;
        const fromCursor = mx !== null && my !== null && Math.random() < 0.35;
        const a: Point = fromCursor
          ? { x: mx!, y: my! }
          : nodes[Math.floor(Math.random() * nodes.length)];
        const nb = a.kind
          ? near(a)
          : nodes.filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < D() * 1.4);
        if (nb.length)
          packets.push({
            a: { ...a },
            b: nb[Math.floor(Math.random() * nb.length)],
            t: 0,
            sp: 0.0009 + Math.random() * 0.0008,
          });
      }
      packets = packets.filter((p) => p.t < 1);
      for (const p of packets) {
        p.t += p.sp * dt;
        const x = p.a.x + (p.b.x - p.a.x) * p.t;
        const y = p.a.y + (p.b.y - p.a.y) * p.t;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 9 * dpr);
        g.addColorStop(0, c);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 9 * dpr, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, 1.8 * dpr, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      const dt = last ? Math.min(t - last, 50) : 16;
      last = t;
      draw(dt);
      if (on) raf = requestAnimationFrame(loop);
      else last = 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mx = (e.clientX - r.left) * dpr;
      my = (e.clientY - r.top) * dpr;
    };
    const onLeave = () => {
      mx = my = null;
    };

    const ro = new ResizeObserver(size);
    ro.observe(cv);
    size();
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver((es) => {
      on = es[0].isIntersecting;
      if (on && !reduce) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(hero);
    if (reduce) draw(0);

    return () => {
      on = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="service-map" aria-hidden="true" />;
}
