"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const NODES = [
  ["01", "Client", "Browser or app sends JSON"],
  ["RL", "Rate limit", "Redis sliding window per IP"],
  ["AU", "Auth", "Token check, role check, 2FA"],
  ["ZD", "Validation", "Zod schema rejects bad input"],
  ["DB", "Data", "PostgreSQL or MySQL via Prisma"],
  ["OK", "Response", "Typed JSON, logged and monitored"],
];

const STEPS: [string, ReactNode][] = [
  [
    "Request arrives",
    <>
      A visitor submits a form or an app calls <code>POST /api/leads</code>.
      Every request gets an ID so I can trace it end to end.
    </>,
  ],
  [
    "Stop abuse first",
    <>
      Before any real work, a Redis sliding window allows a few requests per IP.
      Over the limit returns <code>429</code> right away, so spam costs almost
      nothing.
    </>,
  ],
  [
    "Who are you?",
    <>
      The token is verified, then role-based access control checks the route.
      Sign-in can require a TOTP code from an authenticator app.
    </>,
  ],
  [
    "Never trust input",
    <>
      A Zod schema validates the body. Bad data returns <code>400</code> with
      field errors the UI can show.
    </>,
  ],
  [
    "Read and write safely",
    <>
      Prisma queries run against a typed schema with versioned migrations,
      inside transactions where state matters.
    </>,
  ],
  [
    "Answer and observe",
    <>
      The response is typed and consistent. Errors go to monitoring, and CI runs
      the tests on every push.
    </>,
  ],
];

const N = NODES.length;

export default function RequestFlow() {
  const diagRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pts, setPts] = useState<[number, number][]>([]);
  const [f, setF] = useState(0);

  useEffect(() => {
    let raf = 0;
    let points: [number, number][] = [];

    const measure = () => {
      const diag = diagRef.current;
      const nodes = nodeRefs.current;
      if (!diag || !nodes[0] || !nodes[1]) return;
      const d = diag.getBoundingClientRect();
      const row =
        nodes[0].getBoundingClientRect().top ===
        nodes[1].getBoundingClientRect().top;
      points = nodes.map((n) => {
        const r = n!.getBoundingClientRect();
        return row
          ? [r.left - d.left + r.width / 2, d.height - 14]
          : [16, r.top - d.top + r.height / 2];
      });
      setPts(points);
    };

    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.5;
      const cs = stepRefs.current.map((e) => {
        const r = e!.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let v = 0;
      if (line >= cs[N - 1]) v = N - 1;
      else if (line > cs[0]) {
        for (let i = 0; i < N - 1; i++)
          if (line < cs[i + 1]) {
            v = i + (line - cs[i]) / (cs[i + 1] - cs[i]);
            break;
          }
      }
      setF(v);
    };

    const req = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      req();
    };

    measure();
    req();
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const k = Math.floor(f);
  const fr = f - k;
  const on = Math.round(f);
  const end = f >= N - 1.02;
  let litPath = "";
  let pk: [number, number] = [0, 0];
  if (pts.length === N) {
    const a = pts[k];
    const b = pts[Math.min(k + 1, N - 1)];
    pk = [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr];
    litPath =
      "M" +
      pts
        .slice(0, k + 1)
        .map((p) => p.join(" "))
        .join(" L") +
      ` L${pk[0]} ${pk[1]}`;
  }

  return (
    <section id="flow" className="flow">
      <div className="flow-wrap">
        <h2>How a request moves through my code</h2>
        <p className="lead">
          Scroll: each layer lights up as you read about it.
        </p>

        <div className="flowgrid">
          <div className="sticky">
            <div className="diagram" ref={diagRef}>
              {NODES.map(([icon, title, desc], i) => (
                <div
                  key={title}
                  ref={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  className={
                    "node" + (i === on ? " on" : i < on ? " done" : "")
                  }
                >
                  <i>{icon}</i>
                  <div>
                    <b>{title}</b>
                    <span>{desc}</span>
                  </div>
                </div>
              ))}

              <div className="readout">
                <span>req_7f3a</span>
                <span>{Math.round((f / (N - 1)) * 14)} ms</span>
                <b className={end ? "ok" : ""}>
                  {end ? "200 OK" : "in flight…"}
                </b>
              </div>

              {pts.length === N && (
                <svg className="rail" aria-hidden="true">
                  <path
                    className="base"
                    d={"M" + pts.map((p) => p.join(" ")).join(" L")}
                  />
                  <path className="lit" d={litPath} />
                  {pts.map((p, i) => (
                    <circle
                      key={i}
                      className={"tick" + (i <= f + 0.01 ? " on" : "")}
                      r={4}
                      cx={p[0]}
                      cy={p[1]}
                    />
                  ))}
                  <circle className="pk" r={6} cx={pk[0]} cy={pk[1]} />
                </svg>
              )}
            </div>
          </div>

          <div className="steps">
            {STEPS.map(([title, body], i) => (
              <div
                key={title}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                className={"step" + (i === on ? " on" : "")}
              >
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
