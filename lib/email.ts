import { createHash } from "node:crypto";

export type Mail = { from: string; message: string };

/** Turns whatever was posted into a mail, or nothing if it isn't one. */
export function readMail(input: unknown): Mail | null {
  if (typeof input !== "object" || input === null) return null;
  const { from, message } = input as Record<string, unknown>;
  if (typeof from !== "string" || typeof message !== "string") return null;
  const mail = { from: from.trim(), message: message.trim() };
  const address = mail.from.length <= 254 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(mail.from);
  return address && mail.message && mail.message.length <= 5000 ? mail : null;
}

/** Sends through Resend. A reply goes to the person who wrote. */
export async function sendMail(mail: Mail, to: string, key: string, sender = "Portfolio <onboarding@resend.dev>") {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      // Trying again after a dropped connection never delivers the same mail twice.
      "Idempotency-Key": createHash("sha256").update(`${mail.from}\n${mail.message}`).digest("hex"),
    },
    body: JSON.stringify({ from: sender, to, reply_to: mail.from, subject: `Portfolio: ${mail.from}`, text: mail.message }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

/** Allows a few tries per visitor in a while. Each server keeps its own count, so this slows abuse rather than ending it. */
export function createLimit(most: number, forMs: number) {
  const visits = new Map<string, number[]>();
  return (visitor: string, now = Date.now()) => {
    for (const [name, times] of visits) if (now - times[times.length - 1] >= forMs) visits.delete(name);
    const recent = (visits.get(visitor) ?? []).filter((time) => now - time < forMs);
    if (recent.length >= most) return false;
    visits.set(visitor, [...recent, now]);
    return true;
  };
}
