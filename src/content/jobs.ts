export type Job = {
  title: string;
  company: string;
  short?: string; 
  dates: string;
  location: string;
  highlights: string[]; 
  bullets: string[]; 
  tech: string[];
};

export const jobs: Job[] = [
  {
    title: "Backend Developer Apprentice (Lead Backend since 08/2026)",
    company: "ERA Solutions",
    dates: "01/2026 – Present",
    location: "Remote",
    highlights: [
      "Lead backend developer on a production learning management system",
      "180+ API routes, 9 staff roles, TOTP two-factor authentication",
      "CI/CD to Azure, leading the v2 move to PostgreSQL",
    ],
    bullets: [
      "Lead backend developer for the company's learning management system since 08/2026; supervise one backend developer",
      "Author of about 70% of 1,200+ commits on the platform (Next.js, Node.js, Prisma, Azure MySQL)",
      "Built and maintain 180+ API routes for enrollment, payments, documents, scheduling, and messaging",
      "Designed role-based access control (9 staff roles, permission-checked routes) and authentication with TOTP 2FA, email and SMS one-time codes, and session timeouts",
      "Own the 53-model Prisma schema and migrations",
      "Built CI/CD and scheduled jobs deploying to Azure App Service, with secrets in Azure Key Vault and monitoring in Sentry",
      "Leading the v2 upgrade to PostgreSQL, Argon2 password hashing, and Azure Pipelines",
    ],
    tech: ["Node.js", "Next.js", "Prisma", "MySQL", "PostgreSQL", "Azure", "JWT", "Sentry"],
  },
  {
    title: "Freelance Backend Developer",
    company: "Defense Federal Growth Division",
    short: "DFGD",
    dates: "09/2026 – Present",
    location: "Remote · via Vets4L",
    highlights: [
      "Backend for a public site, admin portal and training platform",
      "About 175 API endpoints on Express, PostgreSQL and Prisma",
      "Microsoft Entra ID sign-in, CRM sync, 290+ test files",
    ],
    bullets: [
      "Backend developer for the public website, admin portal and training platform, working with a frontend developer",
      "Built an Express 5 and TypeScript API (about 175 endpoints) on Azure App Service, with PostgreSQL and Prisma (36 models, 48 migrations)",
      "Implemented Microsoft Entra ID sign-in with role and permission checks on every protected route",
      "Built lead capture and routing with Azure Communication Services email and Monday.com CRM sync through an outbox and scheduled jobs",
      "Added file uploads to Azure Blob Storage, site visit analytics, and AI-assisted training with a usage ledger",
      "Covered the API with 290+ Vitest test files",
    ],
    tech: ["TypeScript", "Express", "PostgreSQL", "Prisma", "Azure", "Entra ID", "Vitest"],
  },
  {
    title: "Backend Developer (Contract)",
    company: "Aurora Solar",
    dates: "09/2025 – 12/2025",
    location: "Remote",
    highlights: [
      "Built the backend MVP for a solar parts comparison tool",
      "Integrated Aurora Solar's design API with paginated responses",
      "Comparison engine matching parts by name and SKU",
    ],
    bullets: [
      "Built the backend MVP for a solar parts comparison tool (Node.js, Express, TypeScript, Prisma, MySQL in Docker), working with a frontend developer and a sales lead",
      "Integrated Aurora Solar's design API with authenticated requests and consistent, paginated responses",
      "Developed a comparison engine that matches design components to internal parts by name and SKU, with fallbacks, and outputs JSON reports",
      "Wrote scripts that seed the parts database from Excel, normalizing headers, values, and pricing flags",
      "Added Jest tests, GitHub Actions CI, Prometheus metrics, and an OpenAPI draft of the API",
    ],
    tech: ["Node.js", "Express", "TypeScript", "Prisma", "MySQL", "Docker", "Jest"],
  },
  {
    title: "Signal Support Systems Specialist (25U), E-4",
    company: "U.S. Army",
    dates: "09/2019 – 09/2023",
    location: "Hinesville, GA",
    highlights: [
      "Kept radio and communications systems mission-ready",
      "Administered network systems and user accounts",
      "Enforced access control while holding a Secret clearance",
    ],
    bullets: [
      "Maintained and tested radio and communications equipment and kept system logs so units stayed mission-ready",
      "Administered network systems and user accounts, resolving access and connectivity issues",
      "Enforced access-control and security procedures while holding a Secret clearance",
      "Mentored junior soldiers on signal systems and procedures",
    ],
    tech: ["Networking", "Radio systems", "Access control"],
  },
];
