export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  image: string;
  github?: string;
  live?: string;
  status?: "In progress" | "Live" | "Archived";
  caseStudy: {
    problem: string;
    solution: string;
    result: string;
  };
};

export const projects: Project[] = [
  {
    slug: "era-academy",
    title: "ERA Academy",
    subtitle: "Job training and certification platform",
    description:
      "A production learning platform for aspiring software developers. I lead the backend and wrote about 70% of its 1,200+ commits: the API, auth, roles, database and deployment.",
    tech: [
      "Next.js",
      "Node.js",
      "Prisma",
      "MySQL",
      "Azure",
      "JWT",
      "Jest",
      "Sentry",
    ],
    image: "/projects/era-academy.webp",
    live: "https://era-academy.dev/",
    status: "Live",
    caseStudy: {
      problem:
        "Students, staff and a partner benefits app all needed one secure system for enrollment, payments, documents, scheduling and messaging.",
      solution:
        "180+ API routes; role-based access for 9 staff roles; sign-in with TOTP 2FA, email/SMS codes and session timeouts; a 53-model Prisma schema; a JWT-secured API for a partner app; scheduled jobs for data retention and access expiry; CI/CD to Azure App Service with Key Vault secrets and Sentry monitoring.",
      result:
        "Running in production; now leading the v2 upgrade to PostgreSQL, Argon2 password hashing and Azure Pipelines.",
    },
  },
  {
    slug: "dfgd",
    title: "DFGD",
    subtitle:
      "Defense Federal Growth Division · site, admin portal and training platform",
    description:
      "I built the backend: a typed Express API on Azure that powers lead routing, a permissioned admin portal, CRM sync, analytics and AI-assisted training.",
    tech: [
      "TypeScript",
      "Express",
      "PostgreSQL",
      "Prisma",
      "Azure",
      "Entra ID",
      "Vitest",
    ],
    image: "/projects/dfgd.webp",
    live: "https://dfgd.vets4l.com/",
    status: "Live",
    caseStudy: {
      problem:
        "The division needed its website to turn visitors into qualified leads, give staff a secure admin portal, and train new team members, all in one system.",
      solution:
        "About 175 REST endpoints over a 36-model PostgreSQL schema (48 migrations); Entra ID sign-in with role and permission middleware; lead capture with routing and email alerts (Azure Communication Services); Monday.com CRM sync with an outbox and schedulers; file uploads to Azure Blob Storage; visit analytics; and a training platform with AI-assisted lessons and an AI usage ledger. Covered by 290+ Vitest unit and integration test files.",
      result: "Live in production at dfgd.vets4l.com.",
    },
  },
  {
    slug: "solar-parts-comparator",
    title: "Solar Parts Comparator",
    subtitle: "Backend API that matches solar designs to a parts catalog",
    description:
      "A typed REST API that pulls a solar design, matches each component to a parts catalog by name and SKU, and returns a pricing and compliance report. Built from scratch with sample data.",
    tech: [
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Docker",
      "Azure",
    ],
    image: "/projects/solar.webp",
    status: "In progress",
    caseStudy: {
      problem:
        "Comparing design parts to a catalog by hand, one line at a time, is slow and error-prone.",
      solution:
        "A matching engine with fallbacks, seeded from Excel, behind a documented, rate-limited API.",
      result: "Write the real result once it is deployed.",
    },
  },
  {
    slug: "commerce-api",
    title: "E-commerce REST API",
    subtitle: "Role-based store backend with JWT auth",
    description:
      "A store backend with routes, controllers and middleware, JWT authentication, role-based permissions, orders, reviews and reports. I designed it as the capstone for a backend course I taught.",
    tech: ["Node.js", "Express", "MySQL", "JWT"],
    image: "/projects/commerce.webp",
    caseStudy: {
      problem:
        "Students needed a realistic backend to learn auth, roles and data modeling.",
      solution:
        "A clean layered API with role-checked routes and real store features.",
      result: "Used to teach a full backend course.",
    },
  },
];
