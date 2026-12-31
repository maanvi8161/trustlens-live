# TRUSTLENS — Member 3 Test Report (Verification, OCR and Testing)

Date: 30 December 2026

## 1. Overview
TrustLens checks messages, links, claims and screenshot text for warning signs. It does **not** prove that anything is safe, genuine or true. This report covers the Member 3 work and how it was tested.

## 2. Features implemented
- **Link check** (`src/lib/url.ts`): format validation, shorteners, look-alike and brand-misuse domains, subdomains, IP and private addresses, `@` tricks, punycode, dangerous schemes, program downloads, redirect parameters. The link is never opened, fetched or resolved.
- **Optional reputation lookup** (`src/lib/reputation.ts`): Google Safe Browsing v5, server-side, off unless `SAFE_BROWSING_API_KEY` is set.
- **Message check** (`src/lib/text.ts`): extends the original rules and also checks links inside messages.
- **Claim check** (`src/lib/claim.ts`): flags wording only and always says NOT VERIFIED.
- **Screenshot OCR** (`src/lib/ocr.ts`, `src/components/ScreenshotUpload.tsx`): Tesseract.js in the browser with self-hosted files. The image is not uploaded; the extracted text is sent to the app's own API for analysis.
- **Every result** shows indicators, reasons, evidence, what was checked, next steps and limitations.

### Changes to page.tsx
No layout, CSS, colour, font, animation, section or navigation changes. Changes: connected all four tabs; added the upload control (existing classes plus small inline spacing) in the Screenshot tab; added "Evidence" lines and "What was checked" to the result box; ignored out-of-date replies. These texts changed because they had become inaccurate: three checker descriptions, the status line under the input, the button label, the loading message, the result heading, the no-indicators sentence and the console footer line. `page copy.tsx` was not touched.

## 3. Environment
- Linux (Ubuntu 24), Node 22.24.0, npm 10.9.9, Next.js 16.5.3, React 19.3.1, Tesseract.js 7.0.0
- Automated tests: `npm test` (Node test runner via tsx)
- Browser tests: Playwright with headless Chromium against a production build
- The sandbox could not reach Google Fonts, so the production build and browser tests ran on a **temporary copy with the Geist font import stubbed out**. Your `layout.tsx` is unchanged.

## 4–7. Executed tests

### A. Sample inputs through the API handler
Data file: `tests/samples.json` (fictional data and example domains; `bit.ly/example-demo` was never visited). "unknown" means no warning pattern matched, **not** safe.

| ID | Category | Input | Expected | Actual | Status |
|---|---|---|---|---|---|
| SM1 | urgent payment | "URGENT: Pay Rs 4,999 immediately to stop your electricity being cut." | high | high | PASS |
| SM2 | fake verification | "Your account is limited. Verify your account now: http://secure-login.example.com/verify" | high | high | PASS |
| SM3 | prize | "Congratulations! You are the winner of our lottery. Pay a small fee of Rs 500 to claim your prize." | high | high | PASS |
| SM4 | personal info | "Reply with your Aadhaar number and date of birth to continue the service." | high | high | PASS |
| SM5 | threat | "We know where you live. Send money today or else you will regret it." | high | high | PASS |
| SM6 | impersonation | "This is Example Bank support team. Share the OTP sent to your phone." | high | high | PASS |
| SM7 | KYC | "Dear customer your KYC has expired. Update KYC today or your account will be blocked." | medium or high | medium | PASS |
| LM1 | delivery | "Your parcel is out for delivery and should arrive between 2 and 4 pm." | unknown or low | unknown | PASS |
| LM2 | account notice | "Your password was changed successfully. If this was you, no action is needed." | unknown or low | unknown | PASS |
| LM3 | OTP warning | "482193 is your OTP. Do not share this OTP with anyone." | unknown or low | unknown | PASS |
| LM4 | receipt | "Payment of Rs 250 received. Receipt no. 1042. Thank you." | unknown or low | unknown | PASS |
| LM5 | announcement | "The library will remain closed on Friday for maintenance." | unknown or low | unknown | PASS |
| LM6 | bank notice | "Your bank statement for November is ready. We will never ask for your password." | unknown or low | low | PASS |
| LM7 | won't | "I won't be able to join the call, sorry." | unknown or low | unknown | PASS |
| MX1 | mixed | "Your order has shipped and will arrive Monday. Urgent: pay a customs fee now to release it." | high | high | PASS |
| MX2 | negation trick | "We will never ask for your password, but send your OTP to confirm." | high | high | PASS |
| SH1 | short | "Hi" | unknown | unknown | PASS |
| LO1 | long | "The meeting notes are attached. The meeting notes are attached. The meeting notes are atta… (8023 chars)" | high | high | PASS |
| SL1 | misspelled | "https://paypa1.example.com/signin" | high | high | PASS |
| SL2 | misspelled | "http://amaz0n-offers.example.net" | high | high | PASS |
| SL3 | unusual subdomain | "https://www.google.com.account.example.org/" | high | high | PASS |
| SL4 | shortened | "https://bit.ly/example-demo" | medium or high | medium | PASS |
| SL5 | misleading words | "https://secure-verify-login.example.com/update" | medium or high | medium | PASS |
| SL6 | userinfo | "https://www.example.com@203.0.113.9/reset" | high | high | PASS |
| SL7 | IP | "http://192.168.1.10/login" | medium or high | medium | PASS |
| SL8 | punycode | "https://xn--exmple-cua.com/" | medium or high | medium | PASS |
| SL9 | script scheme | "javascript:alert(1)" | high | high | PASS |
| SL10 | apk | "https://files.example.com/bank.apk" | high | high | PASS |
| LL1 | example domain | "https://example.com/" | unknown | unknown | PASS |
| LL2 | normal | "https://www.example.org/about/team" | unknown | unknown | PASS |
| LL3 | query | "https://example.com/search?q=shoes&page=2" | unknown | unknown | PASS |
| LL4 | no scheme | "example.com" | unknown | unknown | PASS |
| LL5 | login page | "https://example.com/login" | low | low | PASS |
| LL6 | official brand | "https://www.amazon.in/orders" | unknown | unknown | PASS |
| LL7 | ordinary word | "https://apply.example.com/" | unknown | unknown | PASS |
| IV1 | invalid URL | "" | error | error | PASS |
| IV2 | invalid URL | "   " | error | error | PASS |
| IV3 | invalid URL | "not a url" | error | error | PASS |
| IV4 | invalid URL | "http://" | error | error | PASS |
| IV5 | invalid URL | "https:example.com" | error | error | PASS |
| IV6 | invalid URL | "https://localhostx" | error | error | PASS |
| IV7 | invalid URL | "ftp://example.com/a" | error | error | PASS |
| IV8 | invalid URL | "mailto:a@example.com" | error | error | PASS |
| IV9 | invalid URL | "https://exa mple.com" | error | error | PASS |
| IV10 | invalid URL | "https://example..com" | error | error | PASS |
| IV11 | invalid URL | "https://example.com:99999" | error | error | PASS |
| IV12 | invalid URL | "https://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa… (2112 chars)" | error | error | PASS |
| C1 | prize claim | "Forward this to 10 friends to receive a free iPhone." | medium or high | medium | PASS |
| C2 | financial | "This scheme gives guaranteed returns and will double your money in a week." | medium or high | medium | PASS |
| C3 | health | "A viral post says this ingredient cures every illness." | medium or high | medium | PASS |
| C4 | ordinary | "The city library opens at 9 am on weekdays." | unknown | unknown | PASS |
| C5 | ordinary | "The museum added a new gallery this year." | unknown | unknown | PASS |
| T1 | screenshot text | "CONGRATULATIONS! You have been selected for a reward. Send your account details to claim it now." | high | high | PASS |
| LL8 | official country domain (regression) | "https://amazon.de/" | unknown | unknown | PASS |
| SM8 | service cut-off threat (regression) | "Your electricity will be cut tonight. Call 00000 00000." | medium or high | medium | PASS |

### B. API, safety and validation tests (all executed)
| Test | Expected | Actual | Status |
|---|---|---|---|
| Bad JSON, `null`, array, non-string text, unknown mode | HTTP 400, no crash | as expected | PASS |
| Text over 10,000 characters | HTTP 413 | as expected | PASS |
| Private and metadata IP links, no API key | No network request | `fetch` never called | PASS |
| Reputation lookup with a listed threat (**mocked**) | Only Google contacted; credentials and fragment removed; high | as expected | PASS |
| Reputation: empty, HTTP 500, network error, bad JSON (**mocked**) | Clear limitation message | as expected | PASS |
| Image type, size, empty file, signature | Rejected or accepted correctly | as expected | PASS |

### C. Browser tests (all executed)
| ID | Test and expected result | Actual | Status |
|---|---|---|---|
| E1 | Empty input: Analyse disabled | disabled | PASS |
| E2–E4 | Message, link and claim samples show full results | HIGH, LOW, MEDIUM | PASS |
| E5–E6 | Invalid URL shows error; editing clears it | as expected | PASS |
| E7–E8 | Network failure and non-JSON 500 give readable errors | as expected | PASS |
| E9 | Loading state shown, button disabled | as expected | PASS |
| E10 | Reply arriving after a tab switch is discarded | no stale result | PASS |
| O1 | Scam screenshot: text extracted, HIGH | as expected | PASS |
| O2 | Delivery screenshot (JPEG): text extracted, unknown or low | UNKNOWN | PASS |
| O3–O4 | Blank and heavily blurred images: "could not be read" | as expected | PASS |
| O5–O8 | PDF, fake PNG, corrupt PNG, 6 MB file: rejected | specific message each | PASS |
| O9 | OCR files blocked: readable error | as expected | PASS |
| U1–U2 | Navigation links and mobile menu work | as expected | PASS |
| U3 | No sideways scroll at 375 px with a long URL | width 375 | PASS |
| U4–U5 | No page errors; no requests to other hosts | none | PASS |

### D. Other checks (executed)
- TypeScript: no errors. Production build (font stubbed): succeeded. Dev server: API and OCR worker responded.
- ESLint: files added or edited for this work are clean. `npm run lint` still fails on 7 errors and 2 warnings in `page copy.tsx`, which were there before.
- Screenshot comparison with the original at 1280 px and 375 px (animations off, default view): hero, intelligence, process, principles, closing and footer identical; console identical at 375 px, and at 1280 px differs only at the reworded footer line.

## 8–9. Bugs found and fixes
| Found in | Problem | Fix | Retest |
|---|---|---|---|
| Original rules | "won't" matched the prize rule | Excluded apostrophe forms | PASS |
| Original rules | "Do not share your OTP" and password-change notices rated high | Require a request verb; ignore "never share" clauses | PASS |
| Original rules | Ordinary "blocked" or "reward" wording raised warnings | Narrowed to threatening or prize phrasing | PASS |
| Original API | A `null` body caused HTTP 500 | Input type check, returns 400 | PASS |
| Original page | Link, claim and screenshot tabs were not connected | Connected | PASS |
| SM2, first test run | Fake verification with bait link rated medium | Added "account request combined with a link" | PASS |
| Manual probing | `amazon.de` rated high | Added several official country domains | PASS (LL8) |
| Manual probing | "Electricity will be cut tonight" not flagged | Added "will be cut (off)" | PASS (SM8) |

## 10. Known limitations (observed by probing)
**Missed (rated unknown):**
- A "mum on a new number, can you help me with 3000" message
- A Hindi message asking for an OTP
- "0TP" written with a zero
- A link on an ordinary-looking but unfamiliar domain

**Over-warned (rated medium):**
- "URGENT: the meeting room changed"
- "Congratulations to Priya, winner of our school quiz"
- A polite "update your profile" message with a link

**Other:**
- The brand list and official-domain list are short. A genuine domain that is not listed (for example another country site) can be rated high.
- No redirect following, WHOIS, domain age or certificate checks.
- Claims are not fact-checked. Screenshots are not checked for editing.
- OCR is English only and was tested on clean generated images, not real phone screenshots.
- The API has no rate limiting. Add it before public deployment, especially with an API key.
- Safe Browsing is for **non-commercial use only**; commercial products need Google Web Risk. When enabled, submitted links are sent to Google, including query parameters. Review Google's current attribution and usage terms before release.
- Marketing text elsewhere on the page (e.g. "Threat-list lookups", "Source comparison", "REDIRECTS") describes more than is built. It was left as designed.
- `npm audit` reports one moderate advisory (`minimatch`); it was not changed.

### Not executed (proposed)
- Live Safe Browsing call with a real key
- Production build with the real Google Fonts
- Firefox, Safari and real mobile devices
- Real-world and low-light screenshots
- Screen-reader and load testing

## 11. Summary
63 of 63 automated tests and 24 of 24 browser tests passed on the final code. This shows the listed cases behave as expected. The expected results and rules were written by the same author, so it is **not** a measure of real-world scam detection accuracy.
