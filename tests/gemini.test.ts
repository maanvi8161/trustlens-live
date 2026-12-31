// All Gemini replies here are mocked; no real request is made.
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { addGemini, redact } from "../src/lib/gemini";
import { analyzeClaim } from "../src/lib/claim";
import { analyzeText } from "../src/lib/text";

const reply = (riskLevel: string) =>
  Response.json({
    candidates: [{ content: { parts: [{ text: JSON.stringify({ riskLevel, summary: "s", indicators: [{ title: "t", detail: "d", severity: riskLevel }] }) }] } }],
  });

async function run(impl: () => Promise<Response>, base = analyzeText("Hello"), mode: "message" | "claim" = "message") {
  const spy = mock.method(globalThis, "fetch", impl);
  const result = await addGemini(base, "Hello", mode, "test-key");
  spy.mock.restore();
  return result;
}

test("no key: result unchanged and no request", async () => {
  const spy = mock.method(globalThis, "fetch", async () => reply("high"));
  const base = analyzeText("Hello");
  assert.equal(await addGemini(base, "Hello", "message", ""), base);
  assert.equal(spy.mock.callCount(), 0);
  spy.mock.restore();
});

test("AI can raise the risk", async () => {
  const result = await run(async () => reply("high"));
  assert.equal(result.riskLevel, "high");
  assert.equal(result.indicators.at(-1)!.title, "AI: t");
});

test("AI cannot lower the risk, and low does not replace unknown", async () => {
  const base = analyzeText("Pay a processing fee now");
  assert.equal((await run(async () => reply("low"), base)).riskLevel, "high");
  assert.equal((await run(async () => reply("low"))).riskLevel, "unknown");
});

test("claims stay NOT VERIFIED", async () => {
  const result = await run(async () => reply("high"), analyzeClaim("Water is wet"), "claim");
  assert.match(result.assessment, /NOT VERIFIED/);
});

for (const [name, impl] of [
  ["HTTP 429", async () => new Response("", { status: 429 })],
  ["network failure", async () => { throw new TypeError("offline"); }],
  ["unreadable reply", async () => new Response("<html>")],
  ["wrong shape", async () => reply("extreme")],
] as const) {
  test(`falls back to rules: ${name}`, async () => {
    const result = await run(impl);
    assert.equal(result.riskLevel, "unknown");
    assert.match(result.limitations[0], /AI check NOT performed/);
  });
}

test("redaction", () => {
  const out = redact("Call +91 98765 43210, a@b.com, OTP is 4821, http://x.com/p?token=abc example.com/a?id=9");
  for (const secret of ["98765", "a@b.com", "4821", "abc", "id=9"]) assert.ok(!out.includes(secret), out);
});

test("the AI reply is shown even when rules rate the content higher", async () => {
  const result = await run(async () => reply("low"), analyzeText("Pay a processing fee now"));
  assert.match(result.summary, /^s \(AI reply.*higher rating is kept/);
});
