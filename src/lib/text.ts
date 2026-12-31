import { inspectUrl, parseUrl } from "./url";
import { scoreRisk, type Analysis, type Indicator, type Severity } from "./types";

export const MAX_TEXT_LENGTH = 10000;

const CHECKS: { pattern: RegExp; title: string; detail: string; severity: Severity }[] = [
  {
    pattern: /\b(urgent(ly)?|immediately|act now|right away|final warning|last chance|expires? (today|tonight)|within \d+ (hours?|minutes?))\b/i,
    title: "Urgency or pressure",
    detail: "The message pressures the recipient to act quickly.",
    severity: "medium",
  },
  {
    pattern: /\b((will|shall) be (permanently )?(blocked|suspended|terminated|deactivated|disconnected|cut( off)?|closed|frozen|arrested)|avoid (suspension|blocking|arrest|penalty|disconnection)|legal action|arrest warrant|face (arrest|charges|penalty)|we know where you|or else|you will (regret|be sorry|be harmed))\b/i,
    title: "Threatening language",
    detail: "The message uses consequences or threats to influence action.",
    severity: "medium",
  },
  {
    pattern: /\b(won|winner|lottery|jackpot|giveaway|claim (your|the|my) (gift|prize|reward)|you (have been|are|were) selected|free (gift|iphone|recharge))\b(?!['’])/i,
    title: "Prize or reward language",
    detail: "Unexpected rewards are often used to draw people into scams.",
    severity: "medium",
  },
  {
    pattern: /\b(pay (now|immediately|urgently)|(send|transfer|deposit) (the )?(money|funds|amount|(rs\.?|inr|₹|\$) ?\d[\d,]*)|(processing|registration|release|customs|clearance) (fee|charge)|payment (is )?(required|overdue)|pay (a |an |the )?(small )?(fee|fine|(rs\.?|inr|₹|\$) ?\d[\d,]*)|gift cards?)/i,
    title: "Payment request",
    detail: "The message asks for money or says a payment is required.",
    severity: "high",
  },
  {
    pattern: /\b((verify|confirm|update|validate|reactivate|unlock) (your |the |my )?(account|identity|details|kyc|information|profile)|kyc (is )?(expired|pending|update)|click (here|the link|below)|log ?in now)\b/i,
    title: "Account verification or click request",
    detail: "The message pushes an account action or a click.",
    severity: "medium",
  },
  {
    pattern: /\b(bank|government|police|tax department|income tax|customs|support team|customer care|courier)\b/i,
    title: "Organisation or authority mentioned",
    detail: "A named organisation is not proof of who sent this. Check it independently.",
    severity: "low",
  },
];

const SECRET = /\b(otp|one[- ]time (password|code)|password|passcode|pin|cvv|card (number|details)|bank (account )?(details|number)|account (details|number)|login credentials|aadhaar|pan (card|number)|date of birth|personal (details|information))\b/i;
const ASK = /\b(send|share|enter|provide|submit|give|tell|reply|confirm|verify|update|type|need|require)\b/i;
const WARNING_AGAINST = /\b(never|do not|don['’]?t|will not|won['’]?t)\s+(\w+\s+){0,3}?(share|disclose|send|give|tell|reveal|ask|enter)\b/i;

/** A request for secrets, ignoring clauses that warn against sharing them. */
function secretRequest(text: string): string | null {
  for (const sentence of text.split(/[.!?\n]+/)) {
    const clauses = sentence.split(/[,;]|\bbut\b/i).filter((c) => !WARNING_AGAINST.test(c));
    const rest = clauses.join(" ");
    const secret = SECRET.exec(rest);
    if (secret && ASK.test(rest)) return sentence.trim().slice(0, 140);
  }
  return null;
}

export function extractLinks(text: string): string[] {
  const matches = text.match(/\bhttps?:\/\/[^\s<>"]+|\bwww\.[^\s<>"]+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|net|org|in|ly|gl|gd|gy|co|io|info|xyz|top|example|test)\/[^\s<>"]*/gi) ?? [];
  return [...new Set(matches.map((m) => m.replace(/[.,;:!?)\]'’]+$/, "")))].slice(0, 5);
}

export function analyzeText(text: string): Analysis {
  const indicators: Indicator[] = [];
  for (const { pattern, ...info } of CHECKS) {
    const match = pattern.exec(text);
    if (match) indicators.push({ ...info, evidence: `Matched “${match[0]}”` });
  }
  const secret = secretRequest(text);
  if (secret) {
    indicators.push({
      title: "Sensitive information request",
      detail: "The message appears to ask for secrets or personal details. Never share OTPs or passwords.",
      severity: "high",
      evidence: `“${secret}”`,
    });
  }

  const links = extractLinks(text);
  for (const link of links) {
    const parsed = parseUrl(link);
    if ("error" in parsed) continue;
    for (const item of inspectUrl(parsed)) {
      indicators.push({ ...item, title: `Link: ${item.title}`, evidence: `${link.slice(0, 100)}${item.evidence ? ` (${item.evidence})` : ""}` });
    }
  }
  if (links.length) {
    indicators.push({
      title: "Contains a website link",
      detail: "Its wording and structure were checked, but the destination was not opened.",
      severity: "low",
      evidence: links.join(", ").slice(0, 200),
    });
  }

  const accountRequest = indicators.find((i) => i.title === "Account verification or click request");
  if (accountRequest && links.length) {
    indicators.push({
      title: "Account request combined with a link",
      detail: "Asking you to act on your account through a supplied link is a common phishing pattern, although some genuine messages do it too.",
      severity: "medium",
      evidence: links[0].slice(0, 100),
    });
  }

  const riskLevel = scoreRisk(indicators);
  const assessment = {
    high: "Significant warning signs detected",
    medium: "Some warning signs deserve attention",
    low: "Only minor signals; the message is not verified",
    unknown: "No matching warning patterns found",
  }[riskLevel];

  return {
    riskLevel,
    assessment,
    summary: indicators.length
      ? `Found ${indicators.length} indicator(s) in this text.`
      : "No warning patterns matched. This does not show the message is genuine or safe.",
    indicators,
    checked: ["English wording patterns", `Structure of links in the text (${links.length} found)`],
    nextSteps: [
      "Do not share passwords, OTPs or financial details in response to unsolicited messages.",
      "Verify the sender through a contact method you find yourself, not one given in the message.",
      "Avoid clicking unexpected links.",
    ],
    limitations: [
      "This is a basic rules-based scan, not a determination that something is or is not a scam.",
      "It mainly understands English; new or cleverly worded scams may not match, and genuine messages can.",
      "Sender identity, facts and link destinations were not verified.",
    ],
  };
}
