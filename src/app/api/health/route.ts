import { connection } from "next/server";
import { Redis } from "@upstash/redis";

export async function GET() {
  await connection();

  const started = performance.now();
  let redis: { status: "up" | "down"; latencyMs: number };

  try {
    await Redis.fromEnv().ping();
    redis = {
      status: "up",
      latencyMs: Math.round(performance.now() - started),
    };
  } catch {
    redis = {
      status: "down",
      latencyMs: Math.round(performance.now() - started),
    };
  }

  const ok = redis.status === "up";

  return Response.json(
    {
      status: ok ? "ok" : "degraded",
      time: new Date().toISOString(),
      region: process.env.VERCEL_REGION ?? "local",
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev",
      checks: { redis },
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
