import { NextResponse } from "next/server";
import { analyzeClaim } from "@/lib/claim";
import { addGemini } from "@/lib/gemini";
import { addReputation } from "@/lib/reputation";
import { analyzeText, MAX_TEXT_LENGTH } from "@/lib/text";
import { analyzeUrl, parseUrl } from "@/lib/url";

const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("The request was not valid JSON.", 400);
  }
  if (!body || typeof body !== "object") return fail("Unexpected request format.", 400);

  const { text: rawText, mode = "message" } = body as { text?: unknown; mode?: unknown };
  const text = typeof rawText === "string" ? rawText.trim() : "";
  if (mode !== "message" && mode !== "link" && mode !== "claim" && mode !== "screenshot") {
    return fail("Unknown investigation type.", 400);
  }
  if (!text) return fail("Please provide some text or a link to analyse.", 400);
  if (text.length > MAX_TEXT_LENGTH) return fail("Input is too long. Maximum 10,000 characters.", 413);

  try {
    let result;
    if (mode === "link") {
      const parsed = parseUrl(text);
      if ("error" in parsed) return fail(parsed.error, 400);
      result = await addReputation(analyzeUrl(parsed), parsed.url);
    } else if (mode === "claim") {
      result = analyzeClaim(text);
    } else {
      result = analyzeText(text);
      if (mode === "screenshot") {
        result.limitations.unshift("OCR can misread text. Nothing here shows the screenshot is authentic, unedited or true.");
      }
    }
    result = await addGemini(result, text, mode);
    return NextResponse.json({ success: true, mode, analysedAt: new Date().toISOString(), ...result });
  } catch {
    return fail("Unable to analyse this request.", 500);
  }
}
