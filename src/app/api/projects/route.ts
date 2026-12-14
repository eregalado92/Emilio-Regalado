import { connection, type NextRequest } from "next/server";
import { projects } from "@/content/projects";

export async function GET(request: NextRequest) {
  await connection();

  const tech = request.nextUrl.searchParams.get("tech")?.trim().toLowerCase();

  const data = projects
    .filter((p) => !tech || p.tech.some((t) => t.toLowerCase() === tech))
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      status: p.status ?? "Live",
      tech: p.tech,
      live: p.live ?? null,
    }));

  return Response.json({
    data,
    total: data.length,
    filter: tech ? { tech } : null,
  });
}
