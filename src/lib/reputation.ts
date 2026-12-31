// Optional server-side reputation lookup (Google Safe Browsing v5, non-commercial use only).
// Only ever contacts the fixed Google endpoint. The submitted URL is data, never a fetch target.
import type { Analysis } from "./types";

const ENDPOINT = "https://safebrowsing.googleapis.com/v5/urls:search";

export async function addReputation(analysis: Analysis, url: URL, apiKey = process.env.SAFE_BROWSING_API_KEY): Promise<Analysis> {
  if (url.protocol !== "http:" && url.protocol !== "https:") return analysis;
  const notChecked = (why: string): Analysis => ({
    ...analysis,
    limitations: [`Live reputation check NOT performed (${why}). This is basic structural analysis only.`, ...analysis.limitations],
  });
  if (!apiKey) return notChecked("no API key is configured");

  const target = new URL(url.href);
  target.username = "";
  target.password = "";
  target.hash = "";
  try {
    const query = new URLSearchParams({ urls: target.href, key: apiKey, alt: "json" });
    const response = await fetch(`${ENDPOINT}?${query}`, { signal: AbortSignal.timeout(5000), redirect: "error", cache: "no-store" });
    if (!response.ok) return notChecked(`the service returned HTTP ${response.status}`);
    const data = await response.json();
    const types: string[] = (data.threats ?? []).flatMap((t: { threatTypes?: string[] }) => t.threatTypes ?? []);
    const checked = [...analysis.checked, "Google Safe Browsing lists (the URL was sent to Google)"];
    if (!types.length) {
      return { ...analysis, checked, limitations: ["Google Safe Browsing returned no listing. New or unreported threats may not be listed.", ...analysis.limitations] };
    }
    return {
      ...analysis,
      checked,
      riskLevel: "high",
      assessment: "This link is suspected to be unsafe by a reputation service",
      indicators: [
        {
          title: "Listed by Google Safe Browsing",
          detail: "The address may be unsafe. Advisory provided by Google; listings can be wrong.",
          severity: "high",
          evidence: [...new Set(types)].join(", "),
        },
        ...analysis.indicators,
      ],
    };
  } catch {
    return notChecked("the service could not be reached");
  }
}
