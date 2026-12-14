import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { Resend } from "resend";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.email("Enter a valid email"),
  message: z.string().trim().min(10, "Message is too short").max(5000),
  topic: z.enum(["role", "contract", "hello"]).default("hello"),
  company: z.string().optional(),
});

const topicLabels = {
  role: "Full-time role",
  contract: "Contract",
  hello: "Just saying hi",
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = contactSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        error: "Invalid input",
        issues: z.flattenError(result.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  const ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(3, "1 h"),
    prefix: "contact",
  });

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return Response.json(
      { error: "Too many messages. Please try again later." },
      { status: 429 },
    );
  }

  const { name, email, message, topic, company } = result.data;

  if (company) {
    return Response.json({ ok: true });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to: process.env.CONTACT_TO_EMAIL!,
    replyTo: email,
    subject: `Portfolio: ${topicLabels[topic]} from ${name}`,
    text: `From: ${name} <${email}>\n\n${message}`,
  });

  if (error) {
    console.error("Resend error:", error);
    return Response.json({ error: "Could not send message" }, { status: 500 });
  }

  return Response.json({ ok: true });
}
