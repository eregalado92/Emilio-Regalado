"use client";

import { useEffect, useRef, useState } from "react";

const ENDPOINTS = [
  { id: "health", label: "GET /api/health", method: "GET", url: "/api/health" },
  {
    id: "projects",
    label: "GET /api/projects",
    method: "GET",
    url: "/api/projects",
  },
  {
    id: "filter",
    label: "GET ?tech=Prisma",
    method: "GET",
    url: "/api/projects?tech=Prisma",
  },
  {
    id: "invalid",
    label: "POST /api/contact",
    method: "POST",
    url: "/api/contact",
  },
] as const;

type Id = (typeof ENDPOINTS)[number]["id"];
type Result = { code: number; text: string; ms: number; json: string };

function highlight(src: string) {
  const out: React.ReactNode[] = [];
  const re =
    /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const cls = m[1] ? (m[2] ? "k" : "s") : "n";
    out.push(
      <span key={m.index} className={cls}>
        {m[1] ?? m[0]}
      </span>,
    );
    if (m[2]) out.push(m[2]);
    last = re.lastIndex;
  }
  out.push(src.slice(last));
  return out;
}

async function call(id: Id): Promise<Result> {
  const ep = ENDPOINTS.find((e) => e.id === id)!;
  const t0 = performance.now();
  try {
    const res = await fetch(ep.url, {
      method: ep.method,
      cache: "no-store",
      headers:
        ep.method === "POST"
          ? { "Content-Type": "application/json" }
          : undefined,
      body:
        ep.method === "POST"
          ? JSON.stringify({ name: "", email: "not-an-email", message: "hi" })
          : undefined,
    });
    const body = await res.json().catch(() => ({}));
    return {
      code: res.status,
      text: res.statusText || (res.ok ? "OK" : "Error"),
      ms: Math.round(performance.now() - t0),
      json: JSON.stringify(body, null, 2),
    };
  } catch {
    return {
      code: 0,
      text: "Network error",
      ms: Math.round(performance.now() - t0),
      json: "{}",
    };
  }
}

export default function HeroConsole() {
  const [active, setActive] = useState<Id>("health");
  const [busy, setBusy] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [shown, setShown] = useState(0);
  const raf = useRef(0);

  function show(r: Result) {
    setResult(r);
    setBusy(false);
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(r.json.length);
      return;
    }
    setShown(0);
    let n = 0;
    const tick = () => {
      n += 14;
      setShown(Math.min(n, r.json.length));
      if (n < r.json.length) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  async function run(id: Id) {
    setActive(id);
    setBusy(true);
    show(await call(id));
  }

  useEffect(() => {
    let live = true;
    call("health").then((r) => live && show(r));
    return () => {
      live = false;
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const ok = result && result.code > 0 && result.code < 400;

  return (
    <div className="hcon" aria-label="Live API console">
      <div className="bar" role="group" aria-label="Choose an endpoint">
        {ENDPOINTS.map((e) => (
          <button
            key={e.id}
            aria-pressed={active === e.id}
            onClick={() => run(e.id)}
            disabled={busy}
          >
            {e.label}
          </button>
        ))}
      </div>
      <pre aria-live="polite">
        {busy || !result
          ? "// calling the API..."
          : highlight(result.json.slice(0, shown))}
      </pre>
      <div className="meta">
        <span className={ok ? "s2" : "s4"}>
          {result ? `${result.code} ${result.text}` : "…"}
        </span>
        <span>{result ? `${result.ms} ms` : ""}</span>
        <span className="live">
          <i /> live
        </span>
      </div>
    </div>
  );
}
