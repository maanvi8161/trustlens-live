// Structural URL analysis only. Nothing in this file makes a network request,
// resolves DNS or opens the URL, so there is no SSRF surface here.
import { scoreRisk, type Analysis, type Indicator } from "./types";

export const MAX_URL_LENGTH = 2048;

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly", "buff.ly", "rebrand.ly",
  "cutt.ly", "shorturl.at", "rb.gy", "t.ly", "tiny.cc", "s.id", "lnkd.in", "bit.do",
]);

// A short, deliberately limited list. It is not a registry of legitimate sites.
const BRANDS: Record<string, string[]> = {
  google: ["google.com", "google.co.in", "google.co.uk"],
  amazon: ["amazon.com", "amazon.in", "amazon.co.uk", "amazon.de", "amazon.fr", "amazon.ca", "amazon.co.jp", "amazon.com.au", "amazon.ae"],
  paypal: ["paypal.com"],
  microsoft: ["microsoft.com"],
  apple: ["apple.com"],
  facebook: ["facebook.com"],
  instagram: ["instagram.com"],
  whatsapp: ["whatsapp.com"],
  netflix: ["netflix.com"],
  flipkart: ["flipkart.com"],
  paytm: ["paytm.com"],
  phonepe: ["phonepe.com"],
  icicibank: ["icicibank.com", "icicibank.co.in"],
  hdfcbank: ["hdfcbank.com"],
  sbi: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in"],
};

const SECOND_LEVEL = new Set(["co", "com", "org", "net", "gov", "ac", "edu", "bank"]);
const WORDS = /(login|signin|verify|secure|account|update|confirm|free|prize|winner|claim|reward|bonus|kyc|unlock|suspended)/gi;

export type ParsedUrl = { url: URL; assumedScheme: boolean; raw: string };

export function parseUrl(input: string): ParsedUrl | { error: string } {
  const raw = input.trim();
  if (!raw) return { error: "Please enter a website URL." };
  if (raw.length > MAX_URL_LENGTH) return { error: `URL is too long. Maximum ${MAX_URL_LENGTH} characters.` };
  if (/[\s\u0000-\u001f<>"]/.test(raw)) {
    return { error: "A URL cannot contain spaces, line breaks, quotes or angle brackets. Paste one link only." };
  }
  // "example.com:8080" is a host with a port, not a scheme.
  const scheme = /^([a-z][a-z0-9+.-]*):(?!\d)/i.exec(raw)?.[1]?.toLowerCase();
  if (scheme && !["http", "https", "javascript", "data", "vbscript", "file"].includes(scheme)) {
    return { error: `Unsupported link type "${scheme}:". Only web links (http or https) can be checked.` };
  }
  if ((scheme === "http" || scheme === "https") && !/^https?:\/\//i.test(raw)) {
    return { error: "Incomplete URL: expected // after the colon." };
  }
  let url: URL;
  try {
    url = new URL(scheme ? raw : `https://${raw}`);
  } catch {
    return { error: "This is not a valid URL. Check for missing or mistyped parts." };
  }
  if (url.protocol === "http:" || url.protocol === "https:") {
    const host = url.hostname.replace(/\.$/, "");
    const isIp = host.startsWith("[") || /^\d+\.\d+\.\d+\.\d+$/.test(host);
    const labels = host.split(".");
    if (!isIp && host !== "localhost" && (labels.length < 2 || labels.some((l) => !l) || labels.at(-1)!.length < 2)) {
      return { error: "Incomplete URL: the address needs a full domain name, such as example.com." };
    }
  }
  return { url, assumedScheme: !scheme, raw };
}

export function registrableDomain(host: string): string {
  const parts = host.split(".");
  const take = parts.length > 2 && parts.at(-1)!.length === 2 && SECOND_LEVEL.has(parts.at(-2)!) ? 3 : 2;
  return parts.slice(-take).join(".");
}

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const unswap = (s: string) => s.replace(/rn/g, "m").replace(/vv/g, "w").replace(/0/g, "o").replace(/[1!]/g, "l").replace(/3/g, "e").replace(/5/g, "s");

function brandIndicator(host: string): Indicator | null {
  const domain = registrableDomain(host);
  const name = domain.split(".")[0];
  const official = Object.values(BRANDS).flat();
  if (official.includes(domain)) return null;
  const tokens = host.slice(0, host.length - domain.length).split(/[.-]/).concat(name.split("-")).filter(Boolean);
  for (const brand of Object.keys(BRANDS)) {
    if (tokens.includes(brand) || (brand.length >= 6 && name.includes(brand))) {
      return {
        title: "Brand name on a different domain",
        detail: `The address uses "${brand}", but the registered domain is not one this checker lists for that brand. This is a common way to imitate organisations.`,
        severity: "high",
        evidence: `Actual domain: ${domain}`,
      };
    }
    const lookalike = tokens.some(
      (t) => t !== brand && (unswap(t) === brand || (brand.length >= 6 && Math.abs(t.length - brand.length) <= 1 && editDistance(t, brand) === 1)),
    );
    if (lookalike) {
      return {
        title: "Possible misspelled or look-alike domain",
        detail: `Part of the address closely resembles "${brand}" but is spelled differently.`,
        severity: "high",
        evidence: host,
      };
    }
  }
  return null;
}

export function inspectUrl({ url, assumedScheme, raw }: ParsedUrl): Indicator[] {
  const found: Indicator[] = [];
  const add = (severity: Indicator["severity"], title: string, detail: string, evidence?: string) =>
    found.push({ severity, title, detail, evidence });

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    add("high", "Not an ordinary web link", "javascript:, data: and file: links can run code or open local content. Do not open it.", `${url.protocol}…`);
    return found;
  }

  const host = url.hostname.replace(/\.$/, "");
  const isIp = host.startsWith("[") || /^\d+\.\d+\.\d+\.\d+$/.test(host);

  if (url.username || url.password) {
    add("high", "Text before an @ symbol", "Anything before @ is not the destination. It can be used to make a link look like it goes somewhere else.", `Real host: ${host}`);
  }
  if (isIp) {
    const local = /^(10\.|127\.|0\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) || /^\[(::|f[cd]|fe80)/i.test(host);
    add("medium", local ? "Private or local network address" : "Raw IP address instead of a domain",
      local ? "This points into a local or private network, not a public website." : "Public services normally use domain names. An IP address hides who operates the site.", host);
  } else if (host === "localhost" || host.endsWith(".localhost")) {
    add("medium", "Local machine address", "This points to the device opening it, not a public website.", host);
  } else {
    if (SHORTENERS.has(host.replace(/^www\./, ""))) {
      add("medium", "URL shortener", "The final destination is hidden. The short link was not followed.", host);
    }
    if (host.split(".").some((l) => l.startsWith("xn--"))) {
      add("medium", "Internationalised (punycode) domain", "The domain contains non-English characters, which can imitate familiar letters. Some such domains are legitimate.", host);
    }
    const subdomains = host.slice(0, -registrableDomain(host).length).split(".").filter((l) => l && l !== "www");
    if (subdomains.length >= 3) {
      add("medium", "Unusually many subdomains", "Long chains of subdomains can push the real domain out of view.", `Actual domain: ${registrableDomain(host)}`);
    }
    if (/(^|\.)(com|net|org|in|gov)\./.test(subdomains.join(".") + ".") && subdomains.length >= 2) {
      add("high", "Another web address inside the subdomain", "The start of the address looks like a different website. Only the end of the host name decides where it goes.", `Actual domain: ${registrableDomain(host)}`);
    }
    const brand = brandIndicator(host);
    if (brand) found.push(brand);
    const hostWords = host.match(WORDS);
    if (hostWords) {
      add("medium", "Action or bait words in the domain", "Words like these in a domain name can be used to look official or tempting.", [...new Set(hostWords)].join(", "));
    }
    if ((host.match(/-/g)?.length ?? 0) >= 3) {
      add("low", "Many hyphens in the domain", "Heavily hyphenated names are sometimes used to imitate other sites.", host);
    }
  }

  const pathWords = url.pathname.match(WORDS);
  if (pathWords) {
    add("low", "Account or reward words in the path", "Common on genuine sites too. It matters only alongside other warning signs.", [...new Set(pathWords)].join(", "));
  }
  if (url.protocol === "http:" && !assumedScheme) {
    add("low", "Unencrypted HTTP", "Information sent to this address is not encrypted. HTTPS alone would not prove a site is trustworthy either.", "http://");
  }
  if (url.port) add("low", "Non-standard port", "Most public websites do not specify a port.", `Port ${url.port}`);
  if ([...url.searchParams.values()].some((v) => /^(https?:)?\/\//i.test(v))) {
    add("medium", "Another URL inside the parameters", "The link may redirect you elsewhere after opening.", url.search.slice(0, 120));
  }
  if (/\.(apk|exe|scr|msi|bat|cmd|jar|vbs|ps1|dmg)$/i.test(url.pathname)) {
    add("high", "Link to a program or app file", "Opening it could download software onto your device.", url.pathname.split("/").at(-1));
  }
  if (raw.length > 200) add("low", "Very long URL", "Long URLs can hide the important part.", `${raw.length} characters`);
  return found;
}

export function analyzeUrl(parsed: ParsedUrl): Analysis {
  const indicators = inspectUrl(parsed);
  const riskLevel = scoreRisk(indicators);
  const assessment = {
    high: "Strong structural warning signs in this link",
    medium: "Some features of this link need caution",
    low: "Only minor features noted; the site itself is not verified",
    unknown: "No structural warning signs matched; this is not a safety confirmation",
  }[riskLevel];
  const host = parsed.url.hostname;
  return {
    riskLevel,
    assessment,
    summary: `Basic structural analysis of ${host || parsed.url.protocol}. ${indicators.length} indicator(s) found.${parsed.assumedScheme ? " No http/https was given, so https was assumed for reading it." : ""}`,
    indicators,
    checked: ["URL format", "Domain and subdomain structure", "Look-alikes of a short list of brands", "Known URL shorteners", "Path, parameters, port and scheme"],
    nextSteps: [
      "Do not open the link if you were not expecting it.",
      "Reach the organisation by typing its address yourself or using its official app.",
      "Never enter passwords, OTPs or payment details after following an unsolicited link.",
    ],
    limitations: [
      "The link was not opened or followed, so page content, redirects and downloads are unknown.",
      "Domain age, ownership and certificate were not checked.",
      "A URL's appearance cannot show that a website is safe or malicious.",
    ],
  };
}
