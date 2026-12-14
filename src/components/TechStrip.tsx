const STACK = [
  "TypeScript",
  "Node.js",
  "Express",
  "Next.js",
  "React",
  "PostgreSQL",
  "MySQL",
  "Prisma",
  "REST & GraphQL",
  "JWT & 2FA",
  "Azure",
  "Docker",
  "GitHub Actions",
  "Vitest & Jest",
  "Playwright",
];

export default function TechStrip() {
  return (
    <div className="strip">
      <p className="sr-only">Tech stack: {STACK.join(", ")}</p>
      <div className="marq" aria-hidden="true">
        {[...STACK, ...STACK].map((s, i) => (
          <span key={i}>
            {s}
            <span className="sep">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
