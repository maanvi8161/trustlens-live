import { analyzeText } from "./text";
import { scoreRisk, type Analysis, type Indicator, type Severity } from "./types";

const CHECKS: [RegExp, string, string, Severity][] = [
  [/\b(cures?|heals?) (every|all|any)\b|\bmiracle (cure|remedy)\b/i, "Sweeping health claim", "Claims to cure everything need strong medical evidence.", "medium"],
  [/\b(guaranteed (returns?|profits?|income)|double your (money|investment)|risk[- ]free|earn (rs\.?|inr|₹|\$) ?\d[\d,]*)/i, "Unverified financial promise", "Promised or risk-free returns are a common feature of fraud.", "medium"],
  [/\b(won|winner|lottery|prize|giveaway|free (money|gift|iphone|recharge)|(giving|distributing) (away )?free)\b/i, "Prize or free-offer claim", "Nothing here supports that the offer exists.", "medium"],
  [/\b(forward (this )?to|share (this )?(with|before))\b/i, "Asks to be passed on", "Pressure to share is typical of chain messages.", "medium"],
  [/\b(viral post|sources say|people are saying|they don['’]?t want you to know|doctors hate|secretly)\b/i, "No identifiable source", "The claim leans on unnamed or secret sources.", "low"],
  [/\b(always|never|everyone|no one|100%|proven|shocking)\b/i, "Absolute or sensational wording", "Strong wording is not evidence.", "low"],
];

export function analyzeClaim(text: string): Analysis {
  const indicators: Indicator[] = [];
  for (const [pattern, title, detail, severity] of CHECKS) {
    const match = pattern.exec(text);
    if (match) indicators.push({ title, detail, severity, evidence: `Matched “${match[0]}”` });
  }
  // Keep scam signals (payments, secrets, links) that arrive inside a "claim".
  indicators.push(...analyzeText(text).indicators.filter((i) => i.severity === "high" || i.title.startsWith("Link:")));

  // A claim is never rated "low": that would read as "probably true".
  const scored = scoreRisk(indicators);
  const riskLevel = scored === "low" ? "unknown" : scored;
  return {
    riskLevel,
    assessment: "NOT VERIFIED: no evidence or sources were checked",
    summary: indicators.length
      ? `Found ${indicators.length} reason(s) for caution in how this claim is worded. This is not a true/false verdict.`
      : "No caution patterns matched. That says nothing about whether the claim is true.",
    indicators,
    checked: ["Wording patterns only"],
    nextSteps: [
      "Find the original source and its date.",
      "Look for coverage by independent, reputable outlets or an official body.",
      "Search established fact-checking sites before sharing.",
    ],
    limitations: [
      "No live search, database or fact-checking service was used.",
      "The claim may be true, false or misleading; this tool cannot tell which.",
    ],
  };
}
