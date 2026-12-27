import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createLimit, readMail, sendMail } from "./email.ts";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("accepts a real mail and trims it", () => {
  assert.deepEqual(readMail({ from: " a@b.co ", message: " Hi \n" }), { from: "a@b.co", message: "Hi" });
});

test("refuses anything else", () => {
  for (const bad of [null, "x", {}, { from: "a@b.co" }, { from: "a@b.co", message: "  " }, { from: "nope", message: "Hi" }]) {
    assert.equal(readMail(bad), null);
  }
  assert.equal(readMail({ from: "a@b.co\nBcc: c@d.co", message: "Hi" }), null);
  assert.equal(readMail({ from: "a@b.co, c@d.co", message: "Hi" }), null);
  assert.equal(readMail({ from: "a@b.co", message: "x".repeat(5001) }), null);
});

test("sends once, with replies going to the writer", async () => {
  const calls: RequestInit[] = [];
  globalThis.fetch = async (_url, init) => {
    calls.push(init!);
    return new Response("{}");
  };
  await sendMail({ from: "a@b.co", message: "Hi" }, "me@me.co", "key");
  await sendMail({ from: "a@b.co", message: "Hi" }, "me@me.co", "key");
  const body = JSON.parse(String(calls[0].body));
  assert.equal(body.to, "me@me.co");
  assert.equal(body.reply_to, "a@b.co");
  assert.equal(body.text, "Hi");
  const id = (call: RequestInit) => new Headers(call.headers).get("Idempotency-Key");
  assert.equal(id(calls[0]), id(calls[1]));
});

test("fails loudly when Resend refuses", async () => {
  globalThis.fetch = async () => new Response("bad key", { status: 401 });
  await assert.rejects(sendMail({ from: "a@b.co", message: "Hi" }, "me@me.co", "key"), /401/);
});

test("limits each visitor, then lets them back in", () => {
  const allow = createLimit(2, 1000);
  assert.deepEqual([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1001)], [true, true, false, true, true]);
});
