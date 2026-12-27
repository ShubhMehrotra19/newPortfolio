import { createLimit, readMail, sendMail } from "@/lib/email";
import { site } from "@/lib/site";

const allow = createLimit(5, 10 * 60_000);

export async function POST(request: Request) {
  // Other sites can't post JSON here without permission, which this never gives.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
  const mail = readMail(await request.json().catch(() => null));
  if (!mail) return new Response(null, { status: 400 });

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!allow(visitor)) return new Response(null, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY is missing, so mail from the site can't be sent.");
    return new Response(null, { status: 503 });
  }
  try {
    await sendMail(mail, site.email, key, process.env.RESEND_FROM);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Mail from the site wasn't sent.", error);
    return new Response(null, { status: 502 });
  }
}
