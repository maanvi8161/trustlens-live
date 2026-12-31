export type Severity = "high" | "medium" | "low";
export type RiskLevel = "high" | "medium" | "low" | "unknown";
export type Mode = "message" | "link" | "claim" | "screenshot";

export type Indicator = {
  title: string;
  /** Why this was flagged. */
  detail: string;
  severity: Severity;
  /** The part of the input that triggered the warning. */
  evidence?: string;
};

export type Analysis = {
  riskLevel: RiskLevel;
  assessment: string;
  summary: string;
  indicators: Indicator[];
  checked: string[];
  nextSteps: string[];
  limitations: string[];
};

export function scoreRisk(indicators: Indicator[]): RiskLevel {
  const count = (s: Severity) => indicators.filter((i) => i.severity === s).length;
  if (count("high") >= 1 || count("medium") >= 3) return "high";
  if (count("medium") >= 1) return "medium";
  return indicators.length ? "low" : "unknown";
}
