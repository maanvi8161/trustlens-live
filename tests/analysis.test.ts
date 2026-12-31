import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { POST } from "../src/app/api/analyze/route";
import { hasImageSignature, validateImageMeta } from "../src/lib/ocr";
import { addReputation } from "../src/lib/reputation";
import { analyzeUrl, parseUrl } from "../src/lib/url";
import samples from "./samples.json";

delete process.env.SAFE_BROWSING_API_KEY;
delete process.env.GEMINI_API_KEY;

const call = async (body: unknown, raw = false) => {
  const res = await POST(new Request("http://test/api/analyze", { method: "POST", body: raw ? (body as string) : JSON.stringify(body) }));
  return { status: res.status, data: await res.json() };
};

for (const s of samples) {
  test(`${s.id} ${s.category}`, async () => {
    const { status, data } = await call({ text: s.input, mode: s.mode });
    const actual = data.success ? data.riskLevel : "error";
    assert.ok(s.expect.includes(actual), `expected ${s.expect.join("/")}, got ${actual}: ${JSON.stringify(data.indicators ?? data.error)}`);
    if (status === 200) {
      assert.ok(data.limitations.length && data.nextSteps.length && data.checked.length);
      for (const i of data.indicators) assert.ok(i.title && i.detail && i.evidence);
    } else assert.equal(status < 500, true);
  });
}

test("API rejects unexpected input without crashing", async () => {
  for (const [body, raw] of [["{bad", true], ["null", true], ["[]", true], [{ text: 5 }], [{ text: "x", mode: "other" }]] as [unknown, boolean?][]) {
    assert.equal((await call(body, raw)).status, 400, JSON.stringify(body));
  }
  assert.equal((await call({ text: "a".repeat(10001) })).status, 413);
});

test("analysis never makes a network request without an API key", async () => {
  const spy = mock.method(globalThis, "fetch", async () => { throw new Error("must not be called"); });
  await call({ mode: "link", text: "http://169.254.169.254/latest/meta-data" });
  await call({ mode: "message", text: "see http://127.0.0.1:8080/admin" });
  assert.equal(spy.mock.callCount(), 0);
  spy.mock.restore();
});

const parsed = parseUrl("https://user:pw@example.com/a#frag");
if ("error" in parsed) throw new Error("fixture");

test("reputation (mocked): only Google is contacted; credentials and fragment removed", async () => {
  const spy = mock.method(globalThis, "fetch", async () => Response.json({ threats: [{ url: "x", threatTypes: ["SOCIAL_ENGINEERING"] }] }));
  const result = await addReputation(analyzeUrl(parsed), parsed.url, "test-key");
  const called = new URL(String(spy.mock.calls[0].arguments[0]));
  assert.equal(called.origin, "https://safebrowsing.googleapis.com");
  assert.equal(called.searchParams.get("urls"), "https://example.com/a");
  assert.equal(result.riskLevel, "high");
  spy.mock.restore();
});

for (const [name, impl, text] of [
  ["empty result", async () => Response.json({}), /no listing/],
  ["HTTP 500", async () => new Response("", { status: 500 }), /NOT performed.*500/],
  ["network failure", async () => { throw new TypeError("offline"); }, /could not be reached/],
  ["bad JSON", async () => new Response("<html>"), /NOT performed/],
] as const) {
  test(`reputation (mocked): ${name}`, async () => {
    const spy = mock.method(globalThis, "fetch", impl);
    const result = await addReputation(analyzeUrl(parsed), parsed.url, "test-key");
    assert.match(result.limitations[0], text);
    spy.mock.restore();
  });
}

test("image validation", () => {
  assert.equal(validateImageMeta({ type: "image/png", size: 100 }), null);
  assert.match(validateImageMeta({ type: "application/pdf", size: 100 })!, /Unsupported/);
  assert.match(validateImageMeta({ type: "image/png", size: 0 })!, /empty/);
  assert.match(validateImageMeta({ type: "image/png", size: 6 * 1024 * 1024 })!, /too large/);
  assert.equal(hasImageSignature(new TextEncoder().encode("hello world!")), false);
  assert.equal(hasImageSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), true);
});
